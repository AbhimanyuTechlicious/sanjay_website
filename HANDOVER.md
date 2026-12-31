SANJAYSONI.COM - HANDOVER NOTES


1. CREATE IN AZURE (New team)

Static Web App:
- portal.azure.com > search "Static Web Apps" > Create
- Plan: Standard
- Deployment source: Other
- After it is created, open it > Overview > copy the URL
  (it ends in azurestaticapps.net, this is the NEW URL used below)

Storage account:
- Search "Storage accounts" > Create
- Open it > Configuration > "Allow Blob anonymous access": Enabled > Save
- Open Containers > Add container
  - Name: video1
  - Access level: Blob
- The storage account name is the NEW_STORAGE_NAME used below


2. COPY THE VIDEOS

Get the SAS tokens:
- Open the storage account > Containers > video1 > Shared access tokens
- Old storage (sanjaysportfolio): tick Read and List
- New storage: tick Write, Create and List
- Click "Generate SAS token and URL" > copy "Blob SAS token"

Install AzCopy, then run in the terminal:

azcopy copy "https://sanjaysonistorage.blob.core.windows.net/video1?OLD_SAS" "https://NEW_STORAGE_NAME.blob.core.windows.net/?NEW_SAS" --recursive

Check: this link should play in the browser
https://NEW_STORAGE_NAME.blob.core.windows.net/video1/Highlight.mp4


3. CHANGE THE VIDEO LINKS IN CODE

FIND:
sanjaysonistorage.blob.core.windows.net

REPLACE WITH:
NEW_STORAGE_NAME.blob.core.windows.net

Files (12 places in total):
- dist/index.html: line 9 (1 place), line 123 (2 places)
- dist/journey.html: line 9 (1 place)
- dist/media/highlight/master.m3u8: lines 7, 9, 11
- dist/media/collage-long/master.m3u8: lines 7, 9, 11
- dist/staticwebapp.config.json: line 8 (2 places). If this is missed, the videos will not play

No other code change is needed.


4. DEPLOY (New team)

Get the token:
- Azure > new Static Web App > Overview > Manage deployment token > Copy

Run in the project folder:

npx --yes @azure/static-web-apps-cli deploy ./dist --deployment-token "YOUR_TOKEN" --env production

Open the NEW URL and test the full site before the next step.


5. SWITCH THE DOMAIN
(Low-traffic time, short downtime is possible)

5.1 Unlink from the old web app (Our side)
- Azure > Static Web Apps > sanjaysoni > Custom domains
- Select www.sanjaysoni.com > Delete
- Select sanjaysoni.com > Delete
- This only unlinks the domain, the web app stays as it is

5.2 Connect www (New team)
- Cloudflare > sanjaysoni.com > DNS > Records
- Find the CNAME record "www" > Edit
  - Target: NEW URL (without https://)
  - Proxy status: DNS only (grey cloud)
  - Save
- Azure > new Static Web App > Custom domains > Add
  > Custom domain on other DNS
  - Domain name: www.sanjaysoni.com > Next
  - Record type: CNAME > Add

5.3 Get the TXT code for sanjaysoni.com (New team)
- Azure > new Static Web App > Custom domains > Add
  > Custom domain on other DNS
  - Domain name: sanjaysoni.com > Next
  - Record type: TXT
  - Click "Generate code", wait for the code, then copy it
- This code is the TXT value

5.4 Add the TXT code in Cloudflare (New team)
- Cloudflare > sanjaysoni.com > DNS > Records > Add record
  - Type: TXT
  - Name: @
  - Content: paste the code from Azure
  - Save
- Go back to Azure > Custom domains
- Wait until sanjaysoni.com shows "Validated" or "Ready"
  (it can take from a few minutes to a few hours)

5.5 Point sanjaysoni.com to the new site (New team)
- Cloudflare > DNS > Records
- Find the existing "@" (sanjaysoni.com) A or CNAME record > Edit or replace it
  - Type: CNAME
  - Name: @
  - Target: NEW URL (without https://)
  - Proxy status: DNS only (grey cloud)
  - Save
- Azure creates the HTTPS certificate automatically


6. FINAL CHECK
- https://sanjaysoni.com and https://www.sanjaysoni.com both open
- All videos, tabs and photos work on desktop and iPhone


OUR AZURE
- Nothing needs to be deleted
- Our web apps and storage stay as they are
