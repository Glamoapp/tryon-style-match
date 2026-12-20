ALTER TABLE public.referral_rewards
  ADD COLUMN checkout_session_id text;

CREATE UNIQUE INDEX referral_rewards_checkout_session_unique
  ON public.referral_rewards (checkout_session_id)
  WHERE checkout_session_id IS NOT NULL;

COMMENT ON COLUMN public.referral_rewards.checkout_session_id IS
  'Paid Stripe Checkout session that redeemed this reward; enforces one reward per session.';

CREATE OR REPLACE FUNCTION public.redeem_referral_reward_for_session(
  _user_id uuid,
  _session_id text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  reward_id uuid;
BEGIN
  IF _user_id IS NULL OR _session_id IS NULL OR _session_id !~ '^cs_' THEN
    RETURN false;
  END IF;

  IF EXISTS (
    SELECT 1
      FROM public.referral_rewards
     WHERE user_id = _user_id
       AND checkout_session_id = _session_id
       AND status = 'redeemed'
  ) THEN
    RETURN true;
  END IF;

  SELECT id INTO reward_id
    FROM public.referral_rewards
   WHERE user_id = _user_id
     AND status = 'available'
   ORDER BY earned_at
   LIMIT 1
   FOR UPDATE SKIP LOCKED;

  IF reward_id IS NULL THEN
    RETURN false;
  END IF;

  UPDATE public.referral_rewards
     SET status = 'redeemed',
         redeemed_at = now(),
         checkout_session_id = _session_id
   WHERE id = reward_id;

  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.redeem_referral_reward_for_session(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_referral_reward_for_session(uuid, text)
  TO service_role;