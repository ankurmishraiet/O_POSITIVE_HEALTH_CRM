// Round circle with the patient's initials. Example: "Arjun Sharma" shows "AS".

// A few light colours. Each name picks one of them.
const COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-purple-100 text-purple-700",
  "bg-rose-100 text-rose-700",
];

export default function Avatar({ name }) {
  // "Arjun Sharma" becomes ["Arjun", "Sharma"]
  const words = name.split(" ");

  // First letter of the first word + first letter of the second word
  const firstLetter = words[0][0];
  const secondLetter = words.length > 1 ? words[1][0] : "";
  const initials = firstLetter + secondLetter;

  // The same name always gets the same colour
  const color = COLORS[name.length % COLORS.length];

  return (
    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${color}`}>
      {initials}
    </div>
  );
}
