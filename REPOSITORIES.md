# INCQ repositories and admin

| Local checkout | Proposed GitHub repository | Ownership |
| --- | --- | --- |
| FlightGit | INCQ/Flight | Flight application, installer, and Flight web service |
| ParkHopperGit | INCQ/ParkHopper | ParkHopper application, installer, product web service, and product assets |
| PoolCue | INCQ/PoolCue | PoolCue model designs |
| Incq.com | INCQ/Incq.com | Shared website, admin, and App Engine dispatch |
| INCQ-Media | warmkessel/INCQ-Media | Brand originals and ParkHopper source artwork and 3D models |

The Incq.com checkout contains the committed history of the `incq.com/` subtree from ParkHopper's main branch. Its current site is the static App Engine default service. The existing ParkHopper dispatch file routes `www.incq.com/admin`, its subpaths, and its assets to the ParkHopper service. Flight also ships its own dispatch file. Manage the complete dispatch configuration from this checkout once routing ownership moves here.

## Event rollup

Keep product ingestion on the existing `/api/events/error` endpoints. Both product web builds target `incq-397620`. The ParkHopper service uses the default Datastore namespace. Flight uses `flight` for its event records. The shared admin can query each namespace independently through server-side readers, then merge events by timestamp and include the product and original record key with each row. Keep the first release read-only, with a product filter and visible status when one source is unavailable. PoolCue has no event feed.

Run the admin backend as an App Engine service owned by this repository. Verify authenticated access, events from both namespaces, and the existing ParkHopper form and admin workflows against a staging version. Leave existing product-specific operations on their respective services until their routes and authorization have been verified. Review the full App Engine dispatch configuration before promoting the shared admin or routing either apex or www traffic to it.

## Git migration

Move the ParkHopper remote into the INCQ organization with its existing history and branches. Create private destinations for Flight, PoolCue, and the shared site unless another visibility is intended. Push Flight's existing local history to its own destination and verify the default branch before switching its origin. Its old `warmkessel/Incq.com` remote-tracking branch belongs to a different line of development, so keep that remote available under a legacy name until the migration is verified.

PoolCue's initial commit contains both source models and ignores Finder metadata. Publish the standalone Incq.com history and verify its site build before retiring the copy in ParkHopper. The copied site still deploys as the default App Engine service. Switch its deployment jobs and ownership before removing the old copy.
