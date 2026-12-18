import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(async env => {
  await env.deploy("CampusVote", {
    account: env.namedAccounts.deployer,
    artifact: artifacts.CampusVote,
    args: [],
  });
}, { tags: ["CampusVote"] });
