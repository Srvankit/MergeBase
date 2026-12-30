export function config(
  env: NodeJS.ProcessEnv,
  app?: string,
  staff?: string,
): unknown;
export function handle(req: Request, configuration: unknown): Promise<Response>;
