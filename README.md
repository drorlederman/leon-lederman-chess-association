# אתר עמותת לאון לדרמן לקידום השחמט

אתר בעברית לפרסום פעילויות והודעות של העמותה, עם עמוד זיכרון ללאון לדרמן ז״ל.
בנוי ב-React, TypeScript ו-Vite, ומשתמש ב-Firebase Hosting, Authentication, Cloud Firestore ו-Cloud Storage.

## מה יש באתר

| נתיב | תוכן |
|---|---|
| `/` | דף הבית: שם העמותה, משפט על מטרתה, פעילויות מובילות, הודעות אחרונות ופינת זיכרון |
| `/activities`, `/activities/:id` | פעילויות, מחולקות לקרובות, שוטפות (ללא תאריך) וקודמות |
| `/announcements`, `/announcements/:id` | הודעות לפי תאריך פרסום |
| `/memorial` | עמוד הזיכרון: סיפור חיים, תמונה ראשית, הספדים, מכתבים וגלריה |
| `/memorial/eulogies/:id`, `/memorial/letters/:id` | עמוד נפרד לכל הספד ומכתב, עם כפתור לשיתוף קישור |
| `/about` | אודות העמותה ופרטי קשר ציבוריים |
| `/openings`, `/openings/:id` | פתיחות בשחמט: לוח אינטראקטיבי, הסבר לכל מסע, רעיונות, מלכודות ווריאנטים להעמקה |
| `/memorial/games`, `/memorial/games/:id` | המשחקים של לאון: רשימה עם חיפוש, וצפייה במשחק מסע אחר מסע |
| `/admin` | ממשק הניהול (התחברות עם Google והרשאת מנהל) |

בממשק הניהול אפשר:
- לערוך את שלושת עמודי האתר, פעילויות, הודעות, הספדים, מכתבים וגלריה.
- להעלות תמונות עם טקסט חלופי (חובה לפני פרסום) וכיתוב.
- לשמור כטיוטה, לצפות בתצוגה מקדימה, לפרסם, לבטל פרסום ולמחוק.

**פתיחות בדף הבית:** בכל כניסה מוצגת פתיחה אקראית מבין הפתיחות שפורסמו, עם כפתור "פתיחה אחרת".

**שחמט — כלים ותוכן:**
- הלוח מבוסס על `react-chessboard` (רישיון MIT), והבדיקה של חוקיות המסעים על `chess.js` (רישיון BSD-2). שתי הספריות נטענות רק כשהלוח מוצג.
- 16 פתיחות עם הסברים בעברית שמורות בקובץ `content/openings.json`. הפקודה `npm run import:openings` מעדכנת אותן בפרויקט, ובודקת לפני כן שכל המסעים חוקיים.
- את הפתיחות אפשר לערוך גם בממשק הניהול. המערכת בודקת שהמסעים חוקיים ומציגה שדה הסבר לכל מסע.
- **משחקים:** בממשק הניהול → המשחקים של לאון → "ייבוא מקובץ PGN" אפשר לייבא קובץ עם משחקים רבים. הפרטים (שחקנים, תחרות, תאריך) נקראים מכותרות ה-PGN, והערות {…} בתוך ה-PGN מוצגות ליד המסעים.

שדות מומלצים שעדיין ריקים מסומנים **"להשלמה"** בממשק הניהול בלבד. באתר הציבורי מוצג במקומם מצב ריק נקי.

## מבנה הקוד

```
src/
  lib/firebase.ts      אתחול Firebase ו-Firestore (נטען באתר הציבורי)
  lib/services.ts      Auth ו-Storage (נטענים רק בממשק הניהול)
  lib/content.ts       קריאת תוכן ציבורי
  lib/admin.ts         שמירה, פרסום, ביטול פרסום והעלאת תמונות
  lib/schemas.ts       הגדרת השדות של כל סוג תוכן (כאן מוסיפים שדות)
  pages/public/        עמודי האתר
  pages/admin/         ממשק הניהול
firestore.rules        כללי אבטחה ל-Firestore
storage.rules          כללי אבטחה ל-Storage
scripts/set-admin.mjs  הענקת הרשאת מנהל (Admin SDK)
scripts/seed-demo.mjs  נתוני הדגמה לאמולטור בלבד
tests/rules/           בדיקות כללי אבטחה
tests/e2e/             בדיקות דפדפן (Playwright)
```

## אבטחה והרשאות

- **גלישה ציבורית** אינה דורשת התחברות. Firestore מחזיר למבקרים רק מסמכים עם `status == 'published'`.
- **הרשאת ניהול** היא custom claim בשם `admin: true`:
  - היא מוגדרת רק מצד שרת, באמצעות `scripts/set-admin.mjs` עם Firebase Admin SDK.
  - הסקריפט מעניק אותה רק לחשבון שכבר התחבר עם Google ושכתובתו אומתה.
  - אין בדיקת כתובת דוא״ל בקוד הדפדפן או בכללים. בדיקה אוטומטית מוודאת שמשתמש עם כתובת המנהל אך ללא ה-claim נחסם.
- **תמונות** נשמרות בנתיב `content/{סוג}/{מזהה}/{שם קובץ אקראי}`. כללי Storage בודקים את מסמך האב ב-Firestore, וקובץ נגיש לציבור רק אם:
  - המסמך פורסם, **וגם**
  - שם הקובץ מופיע ברשימת `files` של המסמך.

  לכן תמונות של טיוטה חסומות גם בגישה ישירה.
- **ביטול פרסום** משנה את הסטטוס לטיוטה, וזה חוסם מיד את הגישה. בנוסף הוא מעתיק כל תמונה לנתיב אקראי חדש ומוחק את הקובץ הישן, כך שגם קישורי הורדה עם token שנחשפו בזמן הפרסום מפסיקים לעבוד.
- באתר הציבורי התמונות נטענות בכתובת **ללא token**, כך שכללי האבטחה נבדקים בכל טעינה.

## הרצה מקומית (Firebase Emulator Suite)

דרישות: Node.js 20 ומעלה, Java 11 ומעלה (לאמולטורים), ו-Firebase CLI (`npm i -g firebase-tools`).

```bash
npm install

# טרמינל 1 — אמולטורים (Auth, Firestore, Storage). ממשק האמולטור: http://localhost:4000
npm run emulators

# טרמינל 2 — האתר: http://localhost:5173
npm run dev
```

אחרי עצירת `npm run emulators` הנתונים נשמרים בתיקייה `.emulator-data`. כדי להמשיך מהם: `npm run emulators:resume`.

**נתוני הדגמה (רשות):** הפקודה `npm run seed:demo` טוענת לאמולטור תוכן שמסומן "[תוכן הדגמה]". היא אינה פועלת מול פרויקט אמיתי.

**כניסה כמנהל באמולטור:**
1. גלשו אל http://localhost:5173/admin ולחצו "התחברות עם Google".
2. בחלון האמולטור הוסיפו חשבון עם הכתובת הרצויה.
3. הריצו `npm run set-admin:emulator -- dror.lederman@gmail.com` (או את הכתובת שבחרתם).
4. לחצו "בדיקה חוזרת" בממשק.

## בדיקות

```bash
npm run test:rules   # בדיקות כללי Firestore ו-Storage מול האמולטור
npm run test:e2e     # בנייה ובדיקות דפדפן מול אמולטור Hosting (מחשב ונייד)
npm test             # שתיהן
```

בהרצה הראשונה של בדיקות הדפדפן ייתכן שיהיה צורך ב-`npx playwright install chromium`.

## חיבור לפרויקט Firebase אמיתי

1. **יצירת פרויקט** ב-[Firebase Console](https://console.firebase.google.com/). אחר כך:
   - **Authentication**: הפעילו את ספק ההתחברות **Google**. תחת Settings → Authorized domains הוסיפו את הדומיין של האתר (הדומיינים של Firebase Hosting מאושרים כברירת מחדל).
   - **Firestore Database**: צרו מסד נתונים (מומלץ אזור `eur3` או `europe-west`).
   - **Storage**: הפעילו Cloud Storage.
   - **Web App**: תחת Project settings → Your apps, הוסיפו Web app והעתיקו את פרטי ההגדרה.
2. **הגדרות סביבה:** העתיקו את `.env.example` לקובץ `.env.local`, מלאו את הערכים והגדירו `VITE_USE_EMULATORS=false`. הקובץ אינו נכנס למאגר.
3. **פרויקט ברירת המחדל:** עדכנו את `.firebaserc`, או הריצו `firebase use --add` ובחרו את הפרויקט.
4. **פריסת כללים ואינדקסים:** הריצו `firebase deploy --only firestore,storage`.
   בפריסה הראשונה של כללי Storage, ה-CLI יבקש לאשר הרשאה שמאפשרת ל-Storage לקרוא את Firestore (נדרש לבדיקת סטטוס הפרסום). אשרו.
5. **CORS לדלי Storage:** נדרש כדי שממשק הניהול יוכל להעתיק תמונות בעת ביטול פרסום. עדכנו את `cors.json` עם כתובת האתר האמיתית, ואז הריצו:
   ```bash
   gcloud storage buckets update gs://<BUCKET> --cors-file=cors.json
   ```
6. **בדיקה מקומית מול הפרויקט:** `npm run dev:live`.

## הגדרת מנהל ראשון

1. גלשו אל `/admin` באתר (מקומית עם `npm run dev:live` או אחרי פריסה) והתחברו עם חשבון Google של המנהל הראשוני, `dror.lederman@gmail.com`. יוצג המסך "אין הרשאת ניהול". זה צפוי.
2. צרו מפתח לחשבון שירות: Project settings → Service accounts → Generate new private key. **שמרו את הקובץ מחוץ לתיקיית הפרויקט**, ואל תעלו אותו למאגר.
3. הריצו:
   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS=~/secure/leon-lederman-sa.json
   npm run set-admin -- dror.lederman@gmail.com --project <PROJECT_ID>
   ```
   חלופה ללא קובץ מפתח: `gcloud auth application-default login` עם חשבון בעל הרשאה לפרויקט.
   עם פרטי גישה של משתמש (ולא של חשבון שירות) יש להוסיף את פרויקט המכסה, אחרת תתקבל שגיאת 403:
   ```bash
   GOOGLE_CLOUD_QUOTA_PROJECT=leon-lederman-chess npm run set-admin -- dror.lederman@gmail.com --project leon-lederman-chess
   ```
4. בממשק הניהול לחצו "בדיקה חוזרת".

מנהלים נוספים מוסיפים באותה דרך. הסרת הרשאה: `npm run set-admin -- <email> --revoke --project <PROJECT_ID>`.

כתובת המנהל משמשת להתחברות בלבד. **פרטי הקשר הציבוריים** מוגדרים בנפרד, בממשק הניהול → אודות.

## פריסה ל-Hosting

```bash
npm run deploy   # בנייה ופריסה של Hosting, כללי Firestore וכללי Storage
```

כל הנתיבים מופנים ל-`index.html`, כך שקישורים ישירים לעמודי תוכן עובדים.

## מצב הפרויקט ומה עדיין חסר

**כבר הוגדר:**
- פרויקט Firebase בשם `leon-lederman-chess`, בבעלות חשבון ה-Gmail.
- Web App, שפרטיו נשמרו ב-`.env.local` (הקובץ אינו נכנס למאגר).
- מסד Firestore באזור `eur3`, עם כללי האבטחה והאינדקסים כבר פרוסים.
- התחברות עם Google מופעלת. הדומיינים `leon-lederman-chess.web.app` ו-`firebaseapp.com` מאושרים.
- האתר פרוס ב-Hosting: https://leon-lederman-chess.web.app
- `.firebaserc` מצביע על הפרויקט. סקריפטי האמולטור והבדיקות מקובעים לפרויקט הדמו `demo-leon-lederman`.

**נותר להשלים:**
1. ~~התחברות עם Google~~ — הושלם.
2. ~~שדרוג ל-Blaze והפעלת Storage~~ — הושלם. הדלי `leon-lederman-chess.firebasestorage.app` נמצא ב-`us-central1` (בתחום השימוש החינמי).
3. ~~כללי Storage, CORS והרשאת Storage לקרוא את Firestore~~ — הושלם ונבדק מול הפרויקט החי: קובץ של תוכן מפורסם מחזיר 200, ואחרי ביטול פרסום 403.
   בפרויקט חדש יש להעניק את ההרשאה ידנית אם הפריסה רצה במצב לא אינטראקטיבי:
   ```bash
   gcloud projects add-iam-policy-binding <PROJECT_ID> \
     --member="serviceAccount:service-<PROJECT_NUMBER>@gcp-sa-firebasestorage.iam.gserviceaccount.com" \
     --role="roles/firebaserules.firestoreServiceAgent"
   ```
4. ~~מנהל ראשון~~ — הושלם: `dror.lederman@gmail.com` קיבל הרשאת ניהול.
5. **פריסות חוזרות:** `npm run deploy`.
6. **תוכן:** לא נמצאו חומרים מקומיים בתיקייה, ולא הומצא תוכן. יש להזין דרך ממשק הניהול:
   - משפט המטרה,
   - סיפור החיים והתמונה הראשית,
   - טקסט אודות,
   - פרטי קשר ציבוריים,
   - פעילויות, הודעות, הספדים, מכתבים ותמונות.
7. **דומיין מותאם (רשות):** אם יוגדר, יש לעדכן את `VITE_SITE_URL` ואת `cors.json`.

**תצוגה מקדימה בשיתוף ברשתות (WhatsApp, Facebook):** העמודים מעדכנים כותרת, תיאור ותגיות Open Graph בדפדפן. מנועי חיפוש כמו Google קוראים אותם, אבל רוב הרשתות החברתיות אינן מריצות JavaScript ויציגו את תמונת ברירת המחדל ושם העמותה. תצוגה מקדימה ייחודית לכל עמוד דורשת רינדור בצד שרת (Cloud Functions), ולא נכללה.

## הודעות מהציבור (הספדים, זיכרונות ותגובות)

- בעמוד הזיכרון יש טופס "שתפו זיכרון", ובכל הספד/מכתב יש "הוספת תגובה". אין צורך בהתחברות.
- ההודעות נשמרות באוסף `submissions` בסטטוס `pending`. כללי Firestore מאפשרים לציבור **רק ליצור** הודעה תקינה (שדות מוגבלים, אורך, הסכמה, תגובה רק לפריט שפורסם). קריאה, אישור ומחיקה – למנהלים בלבד.
- בממשק הניהול: "הודעות מהציבור". "אישור ופרסום" יוצר הספד/מכתב/תגובה ומוחק את ההודעה המקורית כולל הדוא"ל; "העברה לעריכה" יוצר טיוטה. תגובות שפורסמו מנוהלות תחת "תגובות".
- הגנה בסיסית מבוטים: שדה מלכודת נסתר. אם יגיע ספאם, אפשר להוסיף Firebase App Check (reCAPTCHA).

### התראה בדוא"ל על הודעה חדשה (Cloud Functions)

הפונקציה `notifyNewSubmission` (בתיקייה `functions/`, אזור europe-west1) נשלחת אוטומטית בכל פעם שנוצר מסמך חדש ב-`submissions`, ושולחת מייל עם תוכן ההודעה וקישור לממשק הניהול. אם השולח השאיר כתובת דוא"ל, אפשר פשוט ללחוץ "השב". הפרויקט חייב להיות בתוכנית Blaze. בכמות הודעות כזו העלות צפויה להיות אפסית.

פרטי הגישה לדואר נשמרים ב-Secret Manager, לא במאגר. הגדרה חד-פעמית:

1. בחשבון Google של השולח מפעילים אימות דו-שלבי ויוצרים **סיסמת אפליקציה** בכתובת https://myaccount.google.com/apppasswords.
2. מריצים את שתי הפקודות האלה ומזינים את הערכים כשמתבקשים:
   ```bash
   firebase functions:secrets:set SMTP_USER --project leon-lederman-chess   # כתובת ה-Gmail, שהיא גם הנמען
   firebase functions:secrets:set SMTP_PASS --project leon-lederman-chess   # סיסמת האפליקציה (16 תווים)
   ```
3. פורסים: `firebase deploy --only functions --project leon-lederman-chess`

אם שליחת המייל נכשלת, ההודעה עדיין נשמרת ומופיעה בממשק הניהול. את השגיאה רואים בלוגים: `firebase functions:log --only notifyNewSubmission`.
בדיקה מקומית: יוצרים את `functions/.secret.local` עם הערכים (הקובץ מוחרג מ-git), ומריצים אמולטור הכולל את `functions`.
