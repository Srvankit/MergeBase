package com.mergebase.repositories.infrastructure;

import com.mergebase.repositories.application.PullRequests;
import com.mergebase.repositories.application.Repositories.Failure;
import java.time.*;
import java.util.*;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;
import tools.jackson.databind.*;

@Service
@ConditionalOnProperty(name="mergebase.contribution.provider",havingValue="github")
final class GitHubPullRequests implements PullRequests {
    private final GitHubApp app;
    private final Environment env;
    private final ObjectMapper mapper;
    private static final Set<String> READ=Set.of("issues","metadata","pull_requests","checks","statuses");
    GitHubPullRequests(Environment env,ObjectMapper mapper,ObjectProvider<GitHubApp.Exchange> exchanges) {
        this.env=env;
        this.mapper=mapper;
        if (!env.getProperty("MB_GH_APP_ENABLED",Boolean.class,false)) throw new IllegalStateException("GitHub integration disabled");
        app=new GitHubApp(env.getRequiredProperty("MB_GH_APP_ID"),env.getRequiredProperty("MB_GH_PRIVATE_KEY"),
                Clock.systemUTC(),exchanges.getIfAvailable(GitHubApp.Direct::new),mapper);
    }
    public Set<Required> policy(long repo) {
        var policy=env.getProperty("MB_GH_REQUIRED_"+repo);
        if (policy==null) return Set.of();
        try {
            var result=new HashSet<Required>();
            for (String entry:policy.split(";",-1)) {
                String[] parts=entry.split(":",3);
                if (parts.length!=3 || !result.add(new Required(parts[0],parts[2],Long.parseLong(parts[1]))))
                    throw new Failure(503);
            }
            return Set.copyOf(result);
        } catch (NumberFormatException invalid) { throw new Failure(503); }
    }
    private JsonNode fetch(String path,String token,String body) {
        var page=app.request(path,token,body);
        if (page.more() || page.data()==null || page.data().has("errors")) throw new Failure(502);
        return page.data();
    }
    private static String str(JsonNode n,String k) {
        if (!n.path(k).isString() || n.get(k).asString().isBlank()) throw new Failure(502);
        return n.get(k).asString();
    }
    private static boolean flag(JsonNode n,String k) {
        if (!n.path(k).isBoolean()) throw new Failure(502);
        return n.get(k).asBoolean();
    }
    private static long id(JsonNode n) { return GitHubApp.number(n.path("id")); }
    private static final String RELATION="""
        query($pr:ID!, $issue:ID!) {
          pr:node(id:$pr) { ... on PullRequest { headRefOid closingIssuesReferences(first:100) {
            nodes { id } pageInfo { hasNextPage } } } }
          issue:node(id:$issue) { ... on Issue { closed timelineItems(last:1,itemTypes:[CLOSED_EVENT]) {
            nodes { ... on ClosedEvent { closer { ... on PullRequest { id } } } } } } }
        }
        """;
    public Evidence read(long installation,String name,long repo,long issue,long issueNumber,long number) {
        try {
            if (!name.matches("[a-zA-Z0-9-]{1,39}/[a-zA-Z0-9_.-]{1,100}") || name.endsWith("/..") || name.endsWith("/."))
                throw new Failure(502);
            Instant start=Instant.now();
            var permissions=new TreeMap<String,String>();
            READ.forEach(k->permissions.put(k,"read"));
            var credential=fetch("/app/installations/"+installation+"/access_tokens",app.jwt(),
                    mapper.writeValueAsString(Map.of("repository_ids",List.of(repo),"permissions",permissions)));
            if (!mapper.valueToTree(permissions).equals(credential.get("permissions"))
                    || !Instant.parse(str(credential,"expires_at")).isAfter(start.plusSeconds(60))) throw new Failure(503);
            String token=str(credential,"token"), root="/repos/"+name;
            var pr=fetch(root+"/pulls/"+number,token,null);
            String head=str(pr.path("head"),"sha"),node=str(pr,"node_id");
            if (flag(pr.path("base").path("repo"),"private") || !head.matches("[a-f0-9]{40}") || !flag(pr.path("head").path("repo"),"fork")
                    && id(pr.path("head").path("repo"))!=repo || flag(pr.path("head").path("repo"),"private"))
                throw new Failure(502);
            var ticket=fetch(root+"/issues/"+issueNumber,token,null);
            if (id(ticket)!=issue || ticket.has("pull_request")) throw new Failure(502);
            String issueNode=str(ticket,"node_id");
            var graph=fetch("/graphql",token,mapper.writeValueAsString(Map.of("query",RELATION,
                    "variables",Map.of("pr",node,"issue",issueNode)))).path("data");
            var links=graph.path("pr").path("closingIssuesReferences");
            if (!head.equals(str(graph.path("pr"),"headRefOid")) || flag(links.path("pageInfo"),"hasNextPage")
                    || !links.path("nodes").isArray()) throw new Failure(502);
            boolean linked=false;
            for (var item:links.get("nodes")) if (issueNode.equals(str(item,"id"))) linked=true;
            var ticketInfo=graph.path("issue");
            boolean closed=flag(ticketInfo,"closed");
            boolean closer=closed && node.equals(ticketInfo.path("timelineItems").path("nodes").path(0)
                    .path("closer").path("id").asString(""));
            if (closed && (!closer || !flag(pr,"merged"))) throw new Failure(410);
            var runs=fetch(root+"/commits/"+head+"/check-runs?per_page=100&filter=latest",token,null);
            var statuses=fetch(root+"/commits/"+head+"/statuses?per_page=100",token,null);
            if (!runs.path("check_runs").isArray() || runs.path("total_count").asInt(-1)!=runs.get("check_runs").size()
                    || !statuses.isArray()) throw new Failure(502);
            var checks=new ArrayList<Check>();
            for (var run:runs.get("check_runs")) checks.add(new Check("check",str(run,"name"),id(run.path("app")),
                    str(run,"head_sha"),"completed".equals(str(run,"status"))?str(run,"conclusion"):"pending"));
            for (var status:statuses) checks.add(new Check("status",str(status,"context"),id(status.path("creator")),
                    head,str(status,"state")));
            var latest=fetch(root+"/pulls/"+number,token,null);
            for (String field:List.of("id","number","node_id","head","base","merged_at","merge_commit_sha","merged","draft","state","user"))
                if (!pr.path(field).equals(latest.path(field))) throw new Failure(503);
            boolean merged=flag(pr,"merged");
            if (merged && !str(pr,"state").equals("closed")
                    || !merged && !pr.path("merged_at").isNull()) throw new Failure(502);
            return new Evidence(id(pr.path("base").path("repo")),id(ticket),GitHubApp.number(pr.path("number")),id(pr),
                    Long.toString(id(pr.path("user"))),str(pr.path("user"),"type"),head,str(pr.path("base"),"sha"),
                    str(pr.path("base"),"ref"),merged?"merged":str(pr,"state"),flag(pr,"draft"),linked,closer,
                    merged?Instant.parse(str(pr,"merged_at")):null,merged?str(pr,"merge_commit_sha"):null,start,checks);
        } catch (Failure failure) { throw failure; }
        catch (RuntimeException malformed) { throw new Failure(502); }
    }
}
