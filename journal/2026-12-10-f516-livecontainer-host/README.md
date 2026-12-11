# F516 LiveContainer as host on the website's free Apple ID route

Done: core/freeroute.js gets the host helpers (hostOf, hostBundleId, liveContainerEntitlements, liteLink,
offersShareSheet); screens/free-apple-id.js pageHost reads `?host=livecontainer` on the website and the setup then
makes the App ID com.kdt.livecontainer.<TEAM>. Unit tests for both.

**Not verified**
- The website does not yet sign LiveContainer's IPA or emit the livecontainer:// link on the Ready page: only the setup's
  App ID and the helpers exist (the signing step is in files outside this task's list). No phone run.
- Nothing selects the LiveContainer host except the URL parameter; no UI toggle.
