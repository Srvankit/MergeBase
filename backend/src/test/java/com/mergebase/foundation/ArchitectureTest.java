package com.mergebase.foundation;

import com.tngtech.archunit.core.importer.*;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.mergebase.audit.api.ForbiddenController;
import com.mergebase.finance.domain.ForbiddenAggregate;
import org.junit.jupiter.api.Test;
import java.util.Set;
import static com.tngtech.archunit.library.dependencies.SlicesRuleDefinition.slices;
import static org.assertj.core.api.Assertions.assertThat;

class ArchitectureTest {
    private static final String ROOT = "com.mergebase.";
    private static final Set<String> OWNERS = Set.of("identity", "organizations", "repositories", "marketplace",
            "bounties", "competition", "contributions", "finance", "reputation", "learning", "recruitment",
            "notifications", "admin", "audit", "foundation");

    @Test void enforceOwnershipAndLayers() {
        var classes = new ClassFileImporter().withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
                .importPackages("com.mergebase");
        assertThat(classes.contain(Database.class)).isTrue();
        assertThat(classes.contain(com.mergebase.audit.application.Commands.class)).isTrue();
        for (var source : classes) {
            if (!Set.of(ROOT+"identity.api.IdentityController",ROOT+"admin.api.OperatorController",
                    ROOT+"repositories.api.RepositoryController",ROOT+"organizations.api.CompanyController",
                    ROOT+"contributions.api.ContributionController",ROOT+"notifications.api.NotificationsController",ROOT+"recruitment.api.RecruitmentController",ROOT+"reputation.api.ProfileController",ROOT+"competition.api.CompetitionController",ROOT+"marketplace.api.MarketplaceController",ROOT+"finance.api.FinanceController",ROOT+"bounties.api.GovernanceController",ROOT+"learning.api.LearningController").contains(source.getName()))
                assertThat(source.isMetaAnnotatedWith(org.springframework.stereotype.Controller.class)
                    || source.isAnnotatedWith(org.springframework.stereotype.Controller.class)).isFalse();
            if (source.getPackageName().equals(ROOT + "audit.application")) {
                for (var dependency : source.getDirectDependenciesFromSelf()) {
                    assertThat(dependency.getTargetClass().getName())
                            .doesNotStartWith("org.springframework.").doesNotStartWith("java.sql.");
                }
            }
        }
        assertThat(classes.contain(ForbiddenController.class)).isFalse();
        checkCycles(classes);
        checkDependencies(classes);
    }

    static class RepositoryBypass {
        com.mergebase.repositories.application.Repositories mirror;
    }

    @Test void rejectsUnapprovedMirrorCaller() {
        reject(RepositoryBypass.class,"repositories.application.Repositories");
    }

    static class BypassProbe {
        com.mergebase.audit.application.Dispatch dispatch;
    }

    @Test void rejectsUnapprovedDispatchCallers() {
        var fixture=new ClassFileImporter().importClasses(BypassProbe.class);
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> checkDependencies(fixture))
                .isInstanceOf(AssertionError.class).hasMessageContaining("audit.application.Dispatch");
    }

    @Test void rejectsCrossOwnerCycle() {
        var fixtures = new ClassFileImporter().importClasses(ForbiddenController.class, ForbiddenAggregate.class);
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> checkCycles(fixtures))
                .isInstanceOf(AssertionError.class).hasMessageContaining("Cycle detected");
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> checkDependencies(
                new ClassFileImporter().importClasses(ForbiddenAggregate.class)))
                .isInstanceOf(AssertionError.class).hasMessageContaining("ForbiddenController");
    }

    @Test void rejectsControllerPersistence() {
        var fixture = new ClassFileImporter().importClasses(ForbiddenController.PersistenceProbe.class);
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> checkDependencies(fixture))
                .isInstanceOf(AssertionError.class).hasMessageContaining("javax.sql.DataSource");
    }

    static class ConstructedPrincipal {
        Object fabricated() { return new com.mergebase.identity.application.Identity.Principal(null,null,null); }
    }

    static class ProviderBypass {
        java.net.http.HttpClient transport;
    }

    @Test void rejectsParticipantConstructionOutsideResolver() {
        reject(ConstructedPrincipal.class,"principal construction");
    }

    @Test void rejectsUnapprovedIdentityImport() {
        reject(com.mergebase.bounties.application.ForbiddenIdentity.class,"identity.application.Identity");
    }

    @Test void rejectsBountyAccessToEducation() {
        reject(com.mergebase.bounties.application.ForbiddenLearning.class,"learning.application.Learning");
    }

    @Test void rejectsUnapprovedProviderTransport() {
        reject(ProviderBypass.class,"java.net.http.HttpClient");
    }

    private void reject(Class<?> fixture,String description) {
        var classes=new ClassFileImporter().importClasses(fixture);
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> checkDependencies(classes))
                .isInstanceOf(AssertionError.class).hasMessageContaining(description);
    }

    static class UnapprovedDecoder {
        org.springframework.security.oauth2.jwt.JwtDecoder decoder;
    }

    @Test void rejectsGatewayVerificationOutsideStaffGateway() {
        reject(UnapprovedDecoder.class,"gateway verifier ownership");
    }

    static class UnapprovedSeatReader {
        com.mergebase.organizations.application.TenantAccess seats;
    }

    @Test void rejectsUnapprovedTenantAccess() {
        reject(UnapprovedSeatReader.class,"organizations.application.TenantAccess");
    }

    static class ForgedTenant {
        Object membership() {
            return new com.mergebase.organizations.application.TenantAccess.Context(null,null,null,null,0,null,null);
        }
    }

    @Test void rejectsUntrustedTenantConstruction() {
        reject(ForgedTenant.class,"tenant context construction");
    }

    static class ForgedStaff {
        Object operator() { return new com.mergebase.admin.application.StaffAccess.Principal(null,1,null); }
    }

    @Test void rejectsConstructingOperatorOutsideResolver() {
        reject(ForgedStaff.class,"staff principal construction");
    }

    private void checkCycles(JavaClasses classes) {
        slices().matching(ROOT + "(*)..").should().beFreeOfCycles().check(classes);
    }

    private void checkDependencies(JavaClasses classes) {
        for (var source : classes) {
            if (source.getName().equals(ROOT + "MergeBaseApplication")) continue;
            String owner = source.getName().substring(ROOT.length()).split("[.]")[0];
            assertThat(OWNERS).contains(owner);
            if (!source.getName().equals(ROOT+"identity.infrastructure.Participants")) {
                for (var call:source.getConstructorCallsFromSelf()) {
                    assertThat(call.getTargetOwner().getName()).as("principal construction")
                            .isNotEqualTo(ROOT+"identity.application.Identity$Principal");
                }
            }
            if (!source.getName().equals(ROOT+"organizations.infrastructure.PostgresCompanies")) {
                for (var call:source.getConstructorCallsFromSelf()) {
                    assertThat(call.getTargetOwner().getName()).as("tenant context construction")
                            .isNotEqualTo(ROOT+"organizations.application.TenantAccess$Context");
                }
            }
            if (!source.getName().equals(ROOT+"admin.infrastructure.Operators")) {
                for (var call:source.getConstructorCallsFromSelf()) {
                    assertThat(call.getTargetOwner().getName()).as("staff principal construction")
                            .isNotEqualTo(ROOT+"admin.application.StaffAccess$Principal");
                }
            }
            for (var dependency : source.getDirectDependenciesFromSelf()) {
                String target = dependency.getTargetClass().getName();
                var check = assertThat(target).as(dependency.getDescription());
                if (target.startsWith("org.springframework.security.oauth2.jwt.") || target.startsWith("com.nimbusds."))
                    assertThat(source.getName()).as("gateway verifier ownership")
                            .isEqualTo(ROOT+"admin.infrastructure.StaffGateway");
                if (target.startsWith("java.net.http.HttpClient"))
                    assertThat(source.getName()).as("java.net.http.HttpClient owner")
                            .isIn(ROOT+"identity.infrastructure.GitHub$Direct",ROOT+"repositories.infrastructure.GitHubApp$Direct");
                if (target.startsWith(ROOT) && !target.startsWith(ROOT + owner + ".")) {
                    if (source.getName().equals(ROOT+"foundation.Problems")
                            && Set.of(ROOT+"learning.application.Learning$Failure",
                                ROOT+"contributions.application.Contributions$Failure",ROOT+"notifications.application.Notifications$Failure",ROOT+"recruitment.application.Recruitment$Failure",ROOT+"reputation.application.Profiles$Failure",ROOT+"competition.application.Competition$Failure",ROOT+"marketplace.application.Marketplace$Failure",ROOT+"finance.application.Finance$Failure",ROOT+"bounties.application.Governance$Failure").contains(target)) continue;
                    if (Set.of(ROOT+"contributions.infrastructure.PostgresContributions",
                            ROOT+"contributions.application.Verification").contains(source.getName())
                            && (target.startsWith(ROOT+"repositories.application.PullRequests")
                            || target.equals(ROOT+"repositories.application.Repositories$Failure"))) continue;
                    if (Set.of(ROOT+"admin.infrastructure.Operators",ROOT+"finance.infrastructure.PostgresFinance")
                            .contains(source.getName()) && target.equals(ROOT+"contributions.application.CandidateEvidence")) continue;
                    if (source.getName().equals(ROOT+"finance.infrastructure.PostgresFinance")
                            && target.startsWith(ROOT+"bounties.application.Governance")) continue;
                    if (Set.of(ROOT+"contributions.infrastructure.PostgresContributions",ROOT+"notifications.infrastructure.PostgresNotifications",ROOT+"recruitment.infrastructure.PostgresRecruitment",ROOT+"reputation.infrastructure.PostgresProfiles",ROOT+"competition.infrastructure.PostgresCompetition",ROOT+"marketplace.infrastructure.PostgresMarketplace",ROOT+"finance.infrastructure.PostgresFinance",ROOT+"learning.infrastructure.PostgresLearning",ROOT+"bounties.infrastructure.PostgresGovernance").contains(source.getName())
                            && (target.startsWith(ROOT+"identity.application.Identity")
                            || target.matches("com[.]mergebase[.]audit[.]application[.](Commands([$].*)?|Fingerprint)"))) continue;
                    if (source.getName().equals(ROOT+"repositories.infrastructure.Mirror")
                            && (target.startsWith(ROOT+"identity.application.Identity") || target.startsWith(ROOT+"organizations.application.TenantAccess"))) continue;
                    if (source.getName().equals(ROOT+"foundation.Problems")
                            && target.equals(ROOT+"repositories.application.Repositories$Failure")) continue;
                    if (source.getName().equals(ROOT+"foundation.Problems")
                            && target.equals(ROOT+"organizations.application.Companies$Failure")) continue;
                    if (source.getName().equals(ROOT+"organizations.infrastructure.PostgresCompanies")
                            && target.startsWith(ROOT+"identity.application.Identity")) continue;
                    if (Set.of(ROOT+"foundation.ParticipantFilter",ROOT+"foundation.HttpSecurityConfiguration",
                            ROOT+"foundation.Problems").contains(source.getName())
                            && target.startsWith(ROOT+"identity.application.")) continue;
                    if (Set.of(ROOT+"foundation.StaffFilter",ROOT+"foundation.HttpSecurityConfiguration",
                            ROOT+"foundation.Problems").contains(source.getName())
                            && target.startsWith(ROOT+"admin.application.StaffAccess")) continue;
                    if (Set.of(ROOT+"identity.infrastructure",ROOT+"admin.infrastructure",
                            ROOT+"repositories.infrastructure",ROOT+"organizations.infrastructure").contains(source.getPackageName())
                            && target.matches("com[.]mergebase[.]audit[.]application[.](Commands([$].*)?|Fingerprint)")) continue;
                    check.startsWith(ROOT + "foundation.api.");
                }
                String layer = source.getPackageName() + ".";
                if (!owner.equals("foundation")) {
                    assertThat(layer).matches("com[.]mergebase[.]" + owner + "[.](api|application|domain|infrastructure)[.].*");
                }
                if (layer.contains(".domain.")) {
                    check.doesNotContain(".application.", ".infrastructure.", ".api.", ".foundation.")
                            .doesNotStartWith("org.springframework.").doesNotStartWith("jakarta.persistence.").doesNotStartWith("java.sql.");
                }
                if (layer.contains(".application.")) check.doesNotContain(".infrastructure.", ".api.");
                if (layer.contains(".api.") || source.isAnnotatedWith(org.springframework.web.bind.annotation.RestController.class)) {
                    check.doesNotContain(".infrastructure.", ".domain.", ".persistence.", "org.springframework.data.repository", "javax.sql.DataSource",
                            "java.sql.", "org.springframework.jdbc", "org.springframework.data");
                }
            }
        }
    }
}
