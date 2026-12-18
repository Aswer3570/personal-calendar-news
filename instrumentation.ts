export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const [{ checkHealth }, { startJobs }] = await Promise.all([
    import('@/server/services/health'),
    import('@/server/jobs'),
  ])
  checkHealth()
  startJobs()
}
