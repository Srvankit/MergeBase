export interface PreviewService {
  getMilestone(): Promise<Readonly<{ code: string; title: string }>>;
}
