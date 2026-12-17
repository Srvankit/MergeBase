# Reproduce the F14 demonstration

Use a separate, fresh Chrome profile on Windows. From the repository root run `.\scripts\web.ps1 dev` and open [MergeBase](http://127.0.0.1:3000/). Keep one origin throughout. The launcher uses the Codex Node 24 and pnpm runtime. Never clear an existing user profile for this walkthrough.

Use [sign in](http://127.0.0.1:3000/auth/sign-in) to select Local studio, Ada Vale or Lin Park. Local studio opens registration the first time. Complete required onboarding fields for each persona. Use Sign out to change account and /workspace to switch enrolled roles. A company seat and a repository assignment are separate provider permissions. The development server is required for review and participation.

## Shared work

1. Explore the homepage, [marketplace](http://127.0.0.1:3000/marketplace) and [funded details](http://127.0.0.1:3000/bounties/funded-1). Inspect the simulated reward, claim rules and consent.
2. Register Local Studio. Include Funder and Company during onboarding. In Funder, open [issue 385](http://127.0.0.1:3000/bounties/create?issue=discover-2), continue with that selected issue and enter Restore keyboard navigation in menus. Describe lost focus on dismissal, keyboard users as the affected audience and restoring trigger focus as the solution. Fill testing, constraints, exclusions, deliverable and criterion fields. Provide skills, contribution and documentation notes. Choose Limited Competition with three slots and enter 100 for the reward. Send version 1 for consent from step six.
3. Sign out and sign in as Ada. Include Maintainer and Hunter. Open [consent](http://127.0.0.1:3000/workspace/maintainer/consent). Verify canvas-grove/iris, grant consent and provide a reason. A consent decision alone creates no charge.
4. Return to Studio's Funder drafts. Resume the same terms, acknowledge version 1 and simulate confirmation. Inspect USD 110 gross including USD 10 fee. Search the marketplace for Restore keyboard navigation. The new listing is funded-1002 in a fresh run.
5. Sign in as Lin with Hunter and Learner enabled. Claim the new listing. Under My contributions choose Submit contribution and Use merged example. Fill all three notes, acknowledge the specification, preview verification and confirm submission. The button supplies the fictional 705 scenario. View the participant through Studio and review it as Ada. Request changes with specific feedback.
6. As Lin inspect the feedback, revise the same pull request and acknowledge the new simulated commit. As Ada inspect both attempts and record technical acceptance with compliance confirmed. Verify the Hunter and Funder views, notification bell and [Notification Centre](http://127.0.0.1:3000/workspace/notifications). One contribution has two attempts and no winner or payment.
7. In a separate queue example use [funded-5](http://127.0.0.1:3000/bounties/funded-5) with an eligible Hunter. Join the waiting list, issue the simulated offer, then inspect the recipient's notification and explicit acceptance or expiry.

## Evidence and consent

As Lin, review reputation and [publication controls](http://127.0.0.1:3000/workspace/settings/privacy). Enable public profile, contribution history, Passport and recruiter discoverability independently. Check [Lin's Passport](http://127.0.0.1:3000/developers/lin-demo/passport). Switch to Learner via /workspace. Enroll at /learn, complete lesson actions, submit a check and use /practice. Return to Hunter. Check recommendations and verify that the accepted work and money did not change.

As Studio in Company, select Orbit Systems. Inspect sponsored opportunities, organization analytics and [Talent](http://127.0.0.1:3000/workspace/company/talent). Save Lin and send a simulated interest. As Lin, respond under /workspace/hunter/interests. Inspect Studio's notifications, then revoke Lin's recruiter discoverability and recheck search, saved records and the Recruitment category. Try Harbor separately to see the access boundary.

Use the Company organization selector to change between Orbit Systems and Harbor. Selection returns to the Company dashboard. Reopen Talent after switching to verify the restriction. A saved interest is simulated and the same organization cannot send a second introduction to the same developer.

## Independent controls

Use [development administration](http://127.0.0.1:3000/admin/sign-in) and complete the simulated challenge as Restricted Superadmin to inspect contributions. Separately use Financial administrator to inspect /admin/settlements/SET-901. Inspect the existing winner and verification references. Confirm only this simulated authorization with a reason. Check the payout remains uninitiated and compare /admin/reconciliation/USD, /admin/reconciliation/archive-usd and /admin/ledger.

Use a second PowerShell terminal to run `.\scripts\web.ps1 test:integration` with the dev server active. The automated demonstration uses disposable Playwright storage, prepared service checkpoints and interactive decisions. It never seeds the ordinary profile. The ignored review gallery is frontend/coverage/f14-review.html. Some clips span simulated account changes and separate scenarios. No real notifications or money move.

## Independent fresh-state verification

With the development server running, execute `.\scripts\web.ps1 test:journey`. The test opens an isolated Chrome context. It prepares the three fictional account profiles and switches the demo session selector between them. The workflow store begins absent. No proposal, consent, receipt, claim, review or publication is seeded.

The test fills the specification and sends the proposal through the browser. It opens the consent request, approves as Ada, resumes the actual draft as Studio, confirms funding, searches for the new listing and claims as Lin. It uses the merged example, requests changes, revises the same pull request and accepts through the independent reviewer interface. It enables public history and Passport publication and prints the resulting Passport. It then reads the captured records through services to verify identities, amounts and evidence. A separate damage check in the disposable context verifies that the recovery screen does not overwrite the log. The original integration suite remains the broader checkpoint-based demonstration.
