# ছবি বাছাই সাইট — সেটআপ গাইড (বাংলা)

কাস্টমার আপনার Google Drive ফোল্ডারের সব ছবি দেখবে, পছন্দের ছবিতে ট্যাপ করে বাছাই করবে, তারপর নাম লিখে Submit করবে।
কে কোন ছবি চেয়েছে, সেটা আপনি Netlify-র "Forms" পেজে দেখবেন (চাইলে ইমেইলেও পাবেন)।

## ধাপ ১ — Drive ফোল্ডার পাবলিক করুন
1. Google Drive-এ ফোল্ডারে রাইট-ক্লিক → Share।
2. General access → "Anyone with the link" → Viewer → Copy link → Done।
3. ফোল্ডারের ভেতরে সাব-ফোল্ডার থাকলে (যেমন "পশুপাখি", "গাড়ি"), সাইটে সেগুলো আলাদা ভাগ হিসেবে দেখাবে (সর্বোচ্চ ৪০টি সাব-ফোল্ডার, এক লেভেল পর্যন্ত)।

## ধাপ ২ — site-config.json ফাইলে লিংক বসান
`site-config.json` ফাইলটি Notepad দিয়ে খুলুন:
- `driveFolderLink`: `PASTE_YOUR_GOOGLE_DRIVE_FOLDER_LINK_HERE` মুছে ফোল্ডারের লিংক বসান (উদ্ধৃতি চিহ্ন " " রেখে দিন)।
- `shopName`, `title`, `subtitle`, `thankYou`: চাইলে লেখা বদলান।
- `maxSelect`: 0 মানে যত খুশি ছবি নেওয়া যাবে। যেমন 10 দিলে সর্বোচ্চ ১০টি।
- `askPhone`: true হলে মোবাইল/Facebook নাম চাওয়া হবে (ঐচ্ছিক ঘর), false হলে শুধু নাম।

## ধাপ ৩ — Netlify-তে আপলোড (GitHub দিয়ে)
জরুরি: Netlify-র শুধু ড্র্যাগ-এন্ড-ড্রপ (Netlify Drop) দিয়ে দিলে সাইট খুলবে, কিন্তু Drive-এর ছবি আসবে না। কারণ ছবির তালিকা পড়ার অংশটা (Netlify Function) Drop-এ চলে না। তাই GitHub দিয়ে দিন:
1. github.com-এ নতুন repository বানান (যেমন `picture-picker`)।
2. "uploading an existing file" → এই zip-এর ভেতরের **সব ফাইল ও ফোল্ডার** টেনে ছেড়ে দিন (`netlify` ফোল্ডারসহ) → Commit changes।
3. app.netlify.com → Add new site → Import an existing project → GitHub → repository বেছে নিন → Deploy। (Build command ফাঁকা রাখুন।)

## ধাপ ৪ — Form চালু করুন (একবারই)
1. Netlify-তে সাইট → **Forms** → "Enable form detection" চাপুন।
2. Deploys → Trigger deploy → Deploy site (আবার deploy)।
3. এখন Forms পেজে `picture-order` নামে ফর্ম দেখাবে। প্রতিটি Submit-এ দেখবেন: নাম, মোবাইল, কয়টি ছবি, ছবির নাম, আর প্রতিটি ছবির Drive লিংক।
4. ইমেইলে পেতে: Site configuration → Notifications → Emails and webhooks → Form submission notifications → Add → Email।

## পরে ছবি যোগ করা
শুধু Drive ফোল্ডারে নতুন ছবি রাখুন। সাইটে আপনাআপনি ২ মিনিটের মধ্যে দেখাবে। আবার আপলোড লাগবে না।
লিংক বা লেখা বদলাতে হলে GitHub-এ `site-config.json` এডিট করুন। Netlify নিজে আবার deploy করবে।

## জানা সীমা
- Netlify ফ্রি প্ল্যানে মাসে ১০০টি form submission পর্যন্ত ফ্রি।
- এটি Google-এর পাবলিক ফোল্ডার ভিউ থেকে তালিকা পড়ে। Google কখনো সেটা বদলালে ঠিক করতে হতে পারে।
- ছবি ফোল্ডারে JPG/PNG/WEBP হিসেবে রাখুন।
