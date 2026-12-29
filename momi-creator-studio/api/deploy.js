export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const token = process.env.VERCEL_TOKEN;
    const supabaseUrl = process.env.SUPABASE_URL || "https://zsplfmiozqcaatsuukuw.supabase.co";
    const supabaseKey = process.env.SUPABASE_ANON_KEY || "sb_publishable_rp8Au4LQ49CoPymRiAGLAg_FvLV8a03";
    if (!token) return res.status(503).json({ error: "Deployment service is not configured." });

    const auth = req.headers.authorization || "";
    if (!auth.startsWith("Bearer ")) return res.status(401).json({ error: "Sign in is required." });
    const userResponse = await fetch(supabaseUrl + "/auth/v1/user", {
      headers: { apikey: supabaseKey, Authorization: auth }
    });
    if (!userResponse.ok) return res.status(401).json({ error: "Your sign-in session is invalid or expired." });
    const user = await userResponse.json();
    if ((user.email || "").toLowerCase() !== "syali6511@gmail.com") {
      return res.status(403).json({ error: "This account is not authorized to deploy projects." });
    }

    const { repoUrl, projectName } = req.body || {};
    let parsed;
    try { parsed = new URL(String(repoUrl || "")); } catch { return res.status(400).json({ error: "Enter a valid GitHub repository URL." }); }
    if (parsed.hostname.toLowerCase() !== "github.com" || parsed.protocol !== "https:") {
      return res.status(400).json({ error: "Only HTTPS GitHub repository URLs are supported." });
    }
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length !== 2) return res.status(400).json({ error: "Use the format https://github.com/MOOSVI5/repository." });
    const owner = parts[0], repo = parts[1].replace(/\.git$/i, "");
    if (owner.toLowerCase() !== "moosvi5" || !/^[A-Za-z0-9_.-]{1,100}$/.test(repo)) {
      return res.status(403).json({ error: "For now, deployments are limited to repositories under the connected MOOSVI5 GitHub account." });
    }

    const name = String(projectName || repo).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 52);
    if (!name || name.length < 1) return res.status(400).json({ error: "Enter a valid project name." });

    const gh = await fetch("https://api.github.com/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo), {
      headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }
    });
    if (!gh.ok) return res.status(400).json({ error: "GitHub repository could not be found or is not publicly readable." });
    const repoInfo = await gh.json();
    if (repoInfo.archived || repoInfo.disabled) return res.status(400).json({ error: "This repository is archived or disabled." });
    const ref = repoInfo.default_branch || "main";

    const vHeaders = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
    const teamId = "team_rFhMqpXXAG7keBEEdDfzo4X0";
    const base = "https://api.vercel.com";
    let projectResponse = await fetch(base + "/v9/projects/" + encodeURIComponent(name) + "?teamId=" + teamId, { headers: vHeaders });
    let project;
    if (projectResponse.ok) {
      project = await projectResponse.json();
    } else if (projectResponse.status === 404) {
      projectResponse = await fetch(base + "/v10/projects?teamId=" + teamId, {
        method: "POST", headers: vHeaders,
        body: JSON.stringify({ name, gitRepository: { type: "github", repo: owner + "/" + repo } })
      });
      const projectData = await projectResponse.json();
      if (!projectResponse.ok) {
        return res.status(projectResponse.status).json({ error: projectData.error?.message || projectData.message || "Vercel could not create the project. Check that GitHub access is connected." });
      }
      project = projectData;
    } else {
      const detail = await projectResponse.json().catch(() => ({}));
      return res.status(projectResponse.status).json({ error: detail.error?.message || "Could not access the Vercel project." });
    }

    const deploymentResponse = await fetch(base + "/v13/deployments?teamId=" + teamId, {
      method: "POST", headers: vHeaders,
      body: JSON.stringify({
        name,
        project: project.id,
        target: "production",
        gitSource: { type: "github", org: owner, repo, ref }
      })
    });
    const deployment = await deploymentResponse.json();
    if (!deploymentResponse.ok) {
      return res.status(deploymentResponse.status).json({ error: deployment.error?.message || deployment.message || "Vercel could not start the deployment. Confirm the repository is connected to Vercel." });
    }
    return res.status(202).json({
      id: deployment.id,
      url: deployment.url ? "https://" + deployment.url : null,
      projectName: name,
      state: deployment.readyState || deployment.status || "BUILDING"
    });
  } catch (error) {
    return res.status(500).json({ error: "Deployment request failed. Please try again." });
  }
}
