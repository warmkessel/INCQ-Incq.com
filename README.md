# INCQ.com – ParkHopper Website

Responsive static marketing website for Google App Engine, editable in Eclipse as a Maven project.

## Pages
- `/` homepage
- `/parkhopper` product features
- `/purchase` $599 retail price and order inquiry
- `/contact` contact form (opens email client)
- `/privacy` basic privacy notice

## Configure before launch
1. Purchase and contact inquiries are addressed to **sales@incq.com** (confirmed). Verify that this mailbox is receiving mail before publishing.
2. Confirm pricing, what's included, shipping, taxes, returns, and warranty. This site deliberately does not claim checkout is active.
3. Replace illustrative copy or images as needed. Ensure you have commercial rights to imagery.
4. Configure a payment provider if you want online credit-card checkout. Do not put card data into a static form.
5. Set your Google Cloud project ID (create a separate project or service if you do not want to overwrite an existing app).

## Purchase flow
The retail price is **$599**. Customers use **Contact Us to Purchase** and send an email to **sales@incq.com**. There is no online checkout or server-side form submission.

## Eclipse setup
File > Import > Maven > Existing Maven Projects, select this directory.

Install the Google Cloud CLI and authenticate:
```
gcloud auth login
gcloud config set project YOUR_GCP_PROJECT_ID
gcloud app create --region=us-west1  # only if App Engine not already created; region cannot be changed
```

From Eclipse Run Configurations > Maven Build:
- Base directory: project root
- Goals: `clean package exec:exec -Dgcp.projectId=YOUR_GCP_PROJECT_ID`

Or from terminal:
```
mvn clean package exec:exec -Dgcp.projectId=YOUR_GCP_PROJECT_ID
```

`exec:exec` invokes `gcloud app deploy` against `src/main/appengine/app.yaml`. **Important:** App Engine `app.yaml` without `service:` deploys to the `default` service, potentially replacing an existing default service in that project. To deploy as a separate service, add `service: incq-web` to app.yaml, then route incq.com to it using App Engine dispatch/domain configuration.

## Custom domain
In Google Cloud Console > App Engine > Settings > Custom Domains, verify ownership of `incq.com` and follow the provided DNS records. Set up both apex and www as desired. DNS propagation and managed SSL issuance can take time.

## Local preview
From `src/main/appengine`, run `python3 -m http.server 8080`, then open http://localhost:8080/ (local links to `/parkhopper` use App Engine's routing, so preview individual `.html` pages directly or use a local rewrite server).

## Tests

Run `mvn test` from this directory with Python 3 on your PATH. The suite checks
App Engine's static routes and the files referenced by the site. Use
`-DskipTests` to skip it.

## Architecture
All content is static HTML/CSS/JS. App Engine static handlers serve assets without a running Flask/Java process. The Python runtime is declared only as an App Engine deployment runtime. Contact forms open the visitor's mail application; no submissions are stored or sent server-side. To accept submissions directly, add a backend or hosted form service with spam protection.


## Classic Royal – Night refresh

The INCQ brand logo is included in `src/main/appengine/assets/` as `incq-header-transparent.png`, `incq-footer-logo.png`, and favicon/touch icons. The website uses a midnight navy, antique gold, and ivory palette; Georgia display headings and clean sans-serif body type. Customer-facing copy avoids Raspberry Pi and resolution specifications. The Classic, Haunted Mansion, and Mickey theme descriptions are included on the home and product pages.

**Eclipse Maven Goals:** `clean package exec:exec -Dgcp.projectId=incq-397620` (deploys to the `default` App Engine service; review the existing service before promoting).

## Camp registration

The secure `/register` route hosts the phone form. Scan a new QR from Camp
Settings → Support → Registration. The link fragment is removed
before submission. Only the Camp backend can issue and consume a registration
code. Deploy that service with the registration endpoints alongside this
site. The `#preview=camp` fragment opens a disabled preview for layout tests.

A registered device offers **Update registration**. The form asks for the
current email before saving new details. It never fetches stored contact
details. An incorrect email invalidates that code. Reopen Registration on
Camp to try again. Blank optional text fields preserve the saved values.
