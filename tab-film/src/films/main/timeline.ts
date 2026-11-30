// The film's timeline: every scene and sound cue reads its frames from here.
export const T = {
  open: 0,
  pull: 40, // J1: macro on the total pulls back to the chat
  thursday: 172, // J2: the chat travels up to Thursday
  scrollBack: 206, // J3: back down to the photo
  press: 228, // the long press lands
  menu: 244,
  tap: 252,
  iris: 254, // J4: "Split with Tab" grows into Tab (the turn)
  scan: 268,
  toCard: 330, // J5: the receipt shrinks into the card's header
  tapWine: 384,
  tapI: 398,
  tapR: 408,
  tapJ: 417,
  tapRest: 438,
  shares: 466,
  tapInes: 496, // J6: Inês's share giant
  inesBack: 548,
  send: 566,
  tear: 610, // spectacle: the receipt tears into five shares
  flip: 618,
  land: 640, // J8: the strips land as the chat card's rows
  paid1: 690,
  paid2: 706,
  paid3: 718,
  paid4: 727,
  paid5: 734,
  settled: 752, // J9: "Settled" lifts out of the header
  claim: 815, // J10: shove to the claim
  lockup: 885, // J11: hard cut on the beat into the mark
  end: 955,
} as const;
