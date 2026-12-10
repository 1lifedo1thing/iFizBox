# T96 test_sigterm_frees_user_lock_only robust

The test raced a fixed 0.3 s pause after the lock vanished: the detached tidy (lock, then unlock twice) runs late under load, so the calls log was read before it finished, and a late tidy could leak into the next case's log. Now it polls (60 s deadline) until both the lock state and the whole call list match, no fixed pause. Ran 3 times alone: pass.

**Not verified**: a run under heavy load (could not reproduce load here).
