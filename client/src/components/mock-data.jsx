export const sampleUsers = [
  { id: "u_amy", name: "Amy Chen", online: true, about: "Design @ SlashRTC" },
  { id: "u_marc", name: "Marc L.", online: false, about: "Frontend enthusiast" },
  { id: "u_sam", name: "Sam Patel", online: true, about: "Product ops" },
  { id: "u_rui", name: "Rui Silva", online: false, about: "Engineer" },
]

export function sampleMessagesFor(userId) {
  const base = [
    { id: "m1", from: "other", text: "Hey! How's it going?", time: "10:12" },
    { id: "m2", from: "me", text: "All good! Working on SlashChat UI.", time: "10:13" },
    {
      id: "m3",
      from: "other",
      text: "Nice! The indigo/purple looks great.",
      time: "10:14",
    },
  ]
  if (userId === "u_amy") return base
  if (userId === "u_marc")
    return [
      { id: "m1", from: "other", text: "Ship it today?", time: "09:45" },
      { id: "m2", from: "me", text: "Yes, polishing now.", time: "09:46" },
    ]
  return base
}
