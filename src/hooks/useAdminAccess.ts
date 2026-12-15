import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const accessKey = ["admin-page-access"];

export function useAdminAccess() {
  const queryClient = useQueryClient();
  const access = useQuery({
    queryKey: accessKey,
    queryFn: async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return false;
      const role = await supabase.from("user_roles").select("role")
        .eq("user_id", data.user.id).eq("role", "admin").maybeSingle();
      return !role.error && role.data?.role === "admin";
    },
    retry: false,
    // Share a recent verification with menu/footer mounts instead of refetching in a render loop.
    staleTime: 30_000,
  });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "INITIAL_SESSION") return;
      // Revoke displayed access immediately; verify outside the auth callback.
      void queryClient.cancelQueries({ queryKey: accessKey });
      queryClient.setQueryData(accessKey, false);
      clearTimeout(timer);
      timer = setTimeout(() => {
        void queryClient.invalidateQueries({ queryKey: accessKey });
      }, 0);
    });
    return () => {
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [queryClient]);

  return { isAdmin: access.data === true && !access.isFetching, loading: access.isPending || access.isFetching };
}