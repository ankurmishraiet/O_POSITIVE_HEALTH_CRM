// Top banner: greeting, time, hospital name, doctor drawing and the AI assistant box.

import { Clock, MapPin } from "lucide-react";
import { doctor } from "../data/dashboardData";
import DoctorIllustration from "./DoctorIllustration";
import AiInsight from "./AiInsight";

// Returns Good morning / afternoon / evening
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function WelcomeBanner() {
  const now = new Date();
  const time = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }).toUpperCase();
  const date = now.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric", weekday: "long" });

  return (
    <section className="flex flex-col items-center gap-4 rounded-xl border border-slate-200 bg-gradient-to-r from-blue-50 via-white to-blue-50 p-5 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-400 hover:shadow-xl lg:flex-row">
      <div className="flex-1">
        <h1 className="text-2xl font-semibold text-slate-900">{getGreeting()},</h1>
        <p className="text-2xl font-bold text-blue-600">{doctor.shortName}! 👋</p>
        <p className="mt-2 text-sm text-slate-500">Here's what's happening in your practice today. Stay aware, stay ahead.</p>

        <div className="mt-4 flex flex-wrap gap-6 text-xs text-slate-600">
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 text-blue-600" />
            <div>
              <p className="font-semibold text-slate-900">{time}</p>
              <p>{date}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 text-blue-600" />
            <div>
              <p className="font-semibold text-slate-900">{doctor.department}</p>
              <p>{doctor.hospital}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Doctor drawing (only on big screens, so small screens keep space) */}
      <div className="hidden 2xl:block">
        <DoctorIllustration />
      </div>

      {/* AI box */}
      <AiInsight />
    </section>
  );
}
