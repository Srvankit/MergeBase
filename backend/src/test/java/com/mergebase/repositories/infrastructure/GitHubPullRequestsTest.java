package com.mergebase.repositories.infrastructure;

import java.time.Instant;
import java.util.*;
import com.mergebase.repositories.application.Repositories.Failure;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.support.DefaultListableBeanFactory;
import org.springframework.mock.env.MockEnvironment;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;

class GitHubPullRequestsTest {
    private static final String HEAD="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
    private final ObjectMapper mapper=new ObjectMapper();

    private GitHubPullRequests provider(String mode) {
        var env=new MockEnvironment();
        new AppFixture().properties().forEach(env::setProperty);
        env.setProperty("MB_GH_REQUIRED_42","check:123:build;status:44:lint");
        var factory=new DefaultListableBeanFactory();
        factory.registerSingleton("controlled",(GitHubApp.Exchange)(path,bearer,body)->{
            if (path.endsWith("/access_tokens")) {
                var request=mapper.readTree(body);
                assertThat(request.get("repository_ids").toString()).isEqualTo("[42]");
                assertThat(request.get("permissions").size()).isEqualTo(5);
                for (var value:request.get("permissions")) assertThat(value.asString()).isEqualTo("read");
                return AppFixture.reply(201,mapper.writeValueAsString(Map.of("token","controlled",
                        "permissions",request.get("permissions"),"expires_at",Instant.now().plusSeconds(300).toString())),Map.of());
            }
            assertThat(bearer).isEqualTo("controlled");
            String data=switch(path) {
                case "/repos/org/project/pulls/7" -> """
                    {"id":59,"node_id":"node","number":7,"user":{"id":8,"type":"User"},"merged":true,"state":"closed",
                     "draft":false,"merged_at":"2026-01-01T00:00:00Z","merge_commit_sha":"%s",
                     "base":{"repo":{"id":42,"private":false},"ref":"main","sha":"%s"},
                     "head":{"repo":{"id":88,"private":false,"fork":true},"sha":"%s"}}
                    """.formatted("c".repeat(40),"b".repeat(40),HEAD);
                case "/repos/org/project/issues/4" -> "{\"id\":99,\"node_id\":\"ticket\"}";
                case "/graphql" -> """
                    {"data":{"pr":{"headRefOid":"%s","closingIssuesReferences":{"nodes":[{"id":"ticket"}],
                    "pageInfo":{"hasNextPage":%s}}},"issue":{"closed":true,
                    "timelineItems":{"nodes":[{"closer":{"id":"node"}}]}}}}
                    """.formatted(HEAD,mode.equals("partial"));
                case "/repos/org/project/commits/"+HEAD+"/check-runs?per_page=100&filter=latest" -> """
                    {"total_count":1,"check_runs":[{"name":"build","app":{"id":123},"status":"completed",
                    "conclusion":"success","head_sha":"%s"}]}
                    """.formatted(HEAD);
                case "/repos/org/project/commits/"+HEAD+"/statuses?per_page=100" ->
                    "[{\"context\":\"lint\",\"creator\":{\"id\":44},\"state\":\"success\"}]";
                default -> throw new AssertionError("Unexpected provider operation");
            };
            if (mode.equals("manual")) data=data.replace("\"closer\":{\"id\":\"node\"}","\"closer\":null");
            if (mode.equals("unmerged")) data=data.replace("\"merged\":true","\"merged\":false");
            return AppFixture.reply(200,data,Map.of());
        });
        return new GitHubPullRequests(env,mapper,factory.getBeanProvider(GitHubApp.Exchange.class));
    }
    @Test void controlledReads() {
        var source=provider("ok");
        var evidence=source.read(10,"org/project",42,99,4,7);
        assertThat(evidence.closedIssue()).isTrue();
        assertThat(evidence.closingRelation()).isTrue();
        assertThat(evidence.head()).isEqualTo(HEAD);
        assertThat(evidence.checks()).hasSize(2);
        assertThat(source.policy(42)).hasSize(2);
    }
    @Test void closedIssueRequiresActualMergedCloser() {
        for (String mode:List.of("manual","unmerged"))
            assertThatThrownBy(()->provider(mode).read(10,"org/project",42,99,4,7))
                    .isInstanceOfSatisfying(Failure.class,f->assertThat(f.status).isEqualTo(410));
    }
    @Test void incompleteRelationsFailClosed() {
        assertThatThrownBy(()->provider("partial").read(10,"org/project",42,99,4,7)).isInstanceOf(Failure.class);
    }
}
