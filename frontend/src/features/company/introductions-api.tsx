"use client";
import { Paged, useCommand, type Access } from "../identity/live";
import { interests, contact } from "@/services/api/tenancy";
export function Interests({
  a: { scope, user },
  org,
}: {
  a: Access;
  org?: string;
}) {
  const { run, pending, feedback } = useCommand();
  return (
    <section>
      <h2>Introductions</h2>
      {feedback}
      <Paged load={(cursor) => interests(scope, org, cursor)}>
        {({ items }) => (
          <>
            {!items.length && <p>No current introductions.</p>}
            {items.map(
              ({ title, message, id, status, organization, stage, tag }) => {
                const send = (input: Parameters<typeof contact>[4]) => {
                  if (confirm("Confirm this introduction update?"))
                    void run(
                      () => contact(scope, user.csrf, org ?? null, tag, input),
                      () => location.reload(),
                    );
                };
                return (
                  <article key={id}>
                    <h3>
                      {title} · {organization}
                    </h3>
                    <p>{message}</p>
                    <p>
                      {status} {stage}
                    </p>
                    <fieldset disabled={pending}>
                      {status === "sent" &&
                        (org ? (
                          <button
                            onClick={() =>
                              send({ id, action: "withdraw", confirmed: true })
                            }
                          >
                            Withdraw
                          </button>
                        ) : (
                          (["accepted", "declined"] as const).map(
                            (decision) => (
                              <button
                                key={decision}
                                onClick={() =>
                                  send({ id, decision, confirmed: true })
                                }
                              >
                                {decision === "accepted" ? "Accept" : "Decline"}
                              </button>
                            ),
                          )
                        ))}
                      {org &&
                        status === "accepted" &&
                        (
                          [
                            "Accepted",
                            "Discussion",
                            "Evaluation preview",
                            "Closed",
                          ] as const
                        ).map((next) => (
                          <button
                            key={next}
                            onClick={() =>
                              send({ id, action: "move", stage: next })
                            }
                          >
                            {next}
                          </button>
                        ))}
                    </fieldset>
                  </article>
                );
              },
            )}
          </>
        )}
      </Paged>
    </section>
  );
}
