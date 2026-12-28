import { randomUUID } from "crypto";
import { MAX_STAKE_AMOUNT } from "@lyricsflip-toolkit/sdk";
import { Harness, createHarness, twoLinkedPlayers } from "./harness";

// LF-099: a wager is refused at creation if open_pot would refuse its stake.
describe("wager stake limits", () => {
  let h: Harness;
  beforeAll(async () => {
    h = await createHarness();
  });
  afterAll(() => h.close());

  const create = async (stakeAmount: string) => {
    const { alice, bob } = await twoLinkedPlayers(h);
    return h.wagers.create({
      matchId: randomUUID(),
      playerAId: alice.id,
      playerBId: bob.id,
      stakeAmount,
    });
  };

  it("accepts one stroop and the maximum stake", async () => {
    await expect(create("1")).resolves.toMatchObject({ stakeAmount: "1" });
    await expect(create(MAX_STAKE_AMOUNT.toString())).resolves.toMatchObject({
      stakeAmount: MAX_STAKE_AMOUNT.toString(),
    });
  });

  it("refuses zero, a negative amount and one above the maximum before anything is stored", async () => {
    for (const bad of ["0", "-1", (MAX_STAKE_AMOUNT + 1n).toString()]) {
      await expect(create(bad)).rejects.toThrow(/stakeAmount/);
    }
  });
});
