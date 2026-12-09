import { useEffect, useState } from "react";
import { getTeamAccess } from "../../services/TeamPerformanceService";

const NO_ACCESS = { canView: false, canSetTargets: false, managerExists: false };

// Asks the server, because access depends on whether a sales manager exists yet
export default function useTeamAccess(user) {
  const [access, setAccess] = useState({ ...NO_ACCESS, loading: true });

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getTeamAccess()
      .then((data) => !cancelled && setAccess({ ...data, loading: false }))
      .catch(() => !cancelled && setAccess({ ...NO_ACCESS, loading: false }));
    return () => {
      cancelled = true;
    };
  }, [user]);

  return access;
}
