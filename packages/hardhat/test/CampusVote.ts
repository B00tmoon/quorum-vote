import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();

async function fixture() {
  const [a, b] = await ethers.getSigners();
  const poll = await ethers.deployContract("CampusVote");
  await poll.waitForDeployment();
  return { poll, a, b };
}

describe("CampusVote", () => {
  it("counts both choices independently", async () => {
    const { poll, a, b } = await networkHelpers.loadFixture(fixture);
    expect(await poll.results()).to.deep.equal([0n, 0n]);
    await poll.vote(true);
    expect(await poll.results()).to.deep.equal([1n, 0n]);
    expect(await poll.hasVoted(a.address)).to.equal(true);
    expect(await poll.hasVoted(b.address)).to.equal(false);
    await poll.connect(b).vote(false);
    expect(await poll.results()).to.deep.equal([1n, 1n]);
  });

  it("publishes the address and choice", async () => {
    const { poll, a } = await networkHelpers.loadFixture(fixture);
    await expect(poll.vote(false)).to.emit(poll, "VoteCast").withArgs(a.address, false);
  });

  it("rejects a second vote without changing totals", async () => {
    const { poll } = await networkHelpers.loadFixture(fixture);
    await poll.vote(false);
    await expect(poll.vote(true)).to.be.revertedWith("Already voted");
    expect(await poll.results()).to.deep.equal([0n, 1n]);
  });
});
