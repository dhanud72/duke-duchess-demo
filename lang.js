/* Kannada and Hindi for the home page and the "change or cancel" page.
   Everything is written in English in the page; this file swaps whole sentences it knows and leaves the rest in English.
   Each line: English, Kannada, Hindi. A native speaker at the salon should read these once before going live. */
(function(){
"use strict";
var KEY="ndd-lang",lang="en";try{lang=localStorage.getItem(KEY)||"en"}catch(e){}
var q=/[?&]lang=(en|kn|hi)\b/.exec(location.search);if(q){lang=q[1];try{localStorage.setItem(KEY,lang)}catch(e){}}
if(["en","kn","hi"].indexOf(lang)<0)lang="en";
var W=[
["Book a visit","ಬುಕ್ ಮಾಡಿ","बुक करें"],["Book","ಬುಕ್","बुक"],["Home","ಮುಖಪುಟ","होम"],["Shop","ಅಂಗಡಿ","दुकान"],["Passes","ಪಾಸ್‌ಗಳು","पास"],["Find us","ವಿಳಾಸ","पता"],["Services","ಸೇವೆಗಳು","सेवाएँ"],["Reviews","ವಿಮರ್ಶೆಗಳು","रिव्यू"],["Sign in","ಸೈನ್ ಇನ್","साइन इन"],
["Hair, beard, skin, nails and makeup for men, women and kids. Two salons in Bengaluru.","ಪುರುಷರು, ಮಹಿಳೆಯರು ಮತ್ತು ಮಕ್ಕಳಿಗೆ ಕೂದಲು, ಗಡ್ಡ, ಚರ್ಮ, ಉಗುರು ಮತ್ತು ಮೇಕಪ್ ಸೇವೆ. ಬೆಂಗಳೂರಿನಲ್ಲಿ ಎರಡು ಸಲೂನ್‌ಗಳು.","पुरुषों, महिलाओं और बच्चों के लिए बाल, दाढ़ी, त्वचा, नाखून और मेकअप की सेवा। बेंगलुरु में दो सैलून।"],
["Open every day","ಪ್ರತಿದಿನ ತೆರೆದಿರುತ್ತದೆ","रोज़ खुला"],["Two salons","ಎರಡು ಸಲೂನ್‌ಗಳು","दो सैलून"],
["Choose a service, choose a time, give your name. That's all.","ಸೇವೆ ಆಯ್ಕೆ ಮಾಡಿ, ಸಮಯ ಆಯ್ಕೆ ಮಾಡಿ, ಹೆಸರು ಕೊಡಿ. ಅಷ್ಟೇ.","सेवा चुनें, समय चुनें, अपना नाम दें। बस इतना ही।"],
["Open every day, 9 AM to 10 PM","ಪ್ರತಿದಿನ ಬೆಳಿಗ್ಗೆ 9 ರಿಂದ ರಾತ್ರಿ 10","रोज़ सुबह 9 से रात 10 बजे तक"],["No account needed","ಖಾತೆ ಬೇಕಿಲ್ಲ","अकाउंट की ज़रूरत नहीं"],["Pay at the salon after your visit","ಸೇವೆಯ ನಂತರ ಸಲೂನ್‌ನಲ್ಲಿ ಹಣ ಕೊಡಿ","सेवा के बाद सैलून में पैसे दें"],["Cancel free up to 4 hours before","4 ಗಂಟೆ ಮುಂಚೆಯವರೆಗೆ ಉಚಿತವಾಗಿ ರದ್ದು ಮಾಡಬಹುದು","4 घंटे पहले तक मुफ़्त में रद्द करें"],
["Already booked?","ಈಗಾಗಲೇ ಬುಕ್ ಮಾಡಿದ್ದೀರಾ?","पहले से बुक किया है?"],["Change or cancel your visit","ಬದಲಿಸಿ ಅಥವಾ ರದ್ದು ಮಾಡಿ","बदलें या रद्द करें"],["Prefer to talk?","ಮಾತನಾಡಬೇಕೆ?","बात करना चाहते हैं?"],["Call the salon","ಸಲೂನ್‌ಗೆ ಕರೆ ಮಾಡಿ","सैलून को कॉल करें"],
["Salon:","ಸಲೂನ್:","सैलून:"],["R R Nagar","ಆರ್ ಆರ್ ನಗರ","आर आर नगर"],["Nagarabhavi","ನಾಗರಭಾವಿ","नागरभावी"],["Change to Nagarabhavi","ನಾಗರಭಾವಿಗೆ ಬದಲಿಸಿ","नागरभावी चुनें"],["Change to R R Nagar","ಆರ್ ಆರ್ ನಗರಕ್ಕೆ ಬದಲಿಸಿ","आर आर नगर चुनें"],
["Service","ಸೇವೆ","सेवा"],["Time","ಸಮಯ","समय"],["Details","ವಿವರ","जानकारी"],
["What would you like done?","ನಿಮಗೆ ಯಾವ ಸೇವೆ ಬೇಕು?","आपको कौन सी सेवा चाहिए?"],["Tap what you want. You can choose up to 4.","ಬೇಕಾದ್ದನ್ನು ಒತ್ತಿ. 4 ರವರೆಗೆ ಆಯ್ಕೆ ಮಾಡಬಹುದು.","जो चाहिए उस पर टैप करें। 4 तक चुन सकते हैं।"],
["Hair","ಕೂದಲು","बाल"],["Skin","ಚರ್ಮ","त्वचा"],["Nails","ಉಗುರು","नाखून"],["Bridal & makeup","ವಧು ಅಲಂಕಾರ ಮತ್ತು ಮೇಕಪ್","दुल्हन और मेकअप"],
["Haircut & styling","ಹೇರ್‌ಕಟ್ ಮತ್ತು ಸ್ಟೈಲಿಂಗ್","हेयरकट और स्टाइलिंग"],["Beard grooming","ಗಡ್ಡ ಟ್ರಿಮ್","दाढ़ी ट्रिम"],["Kids haircut","ಮಕ್ಕಳ ಹೇರ್‌ಕಟ್","बच्चों का हेयरकट"],["Hair spa","ಹೇರ್ ಸ್ಪಾ","हेयर स्पा"],["Hair colouring & highlights","ಕೂದಲಿಗೆ ಬಣ್ಣ ಮತ್ತು ಹೈಲೈಟ್ಸ್","बालों का रंग और हाइलाइट्स"],["Keratin treatment","ಕೆರಾಟಿನ್ ಟ್ರೀಟ್‌ಮೆಂಟ್","केराटिन ट्रीटमेंट"],["Facial care","ಫೇಶಿಯಲ್","फेशियल"],["Skin consultation","ಚರ್ಮದ ಸಲಹೆ","त्वचा की सलाह"],["Manicure","ಮ್ಯಾನಿಕ್ಯೂರ್","मैनीक्योर"],["Pedicure","ಪೆಡಿಕ್ಯೂರ್","पेडीक्योर"],["Makeup","ಮೇಕಪ್","मेकअप"],["Complete makeover","ಪೂರ್ಣ ಮೇಕ್‌ಓವರ್","पूरा मेकओवर"],["Bridal grooming","ವಧು ಅಲಂಕಾರ","दुल्हन की तैयारी"],
["Cut and styling, for men and women","ಪುರುಷರು ಮತ್ತು ಮಹಿಳೆಯರಿಗೆ ಕಟ್ ಮತ್ತು ಸ್ಟೈಲಿಂಗ್","पुरुषों और महिलाओं के लिए कट और स्टाइलिंग"],["Trim and shape","ಟ್ರಿಮ್ ಮತ್ತು ಆಕಾರ","ट्रिम और शेप"],["For boys and girls","ಹುಡುಗರು ಮತ್ತು ಹುಡುಗಿಯರಿಗೆ","लड़कों और लड़कियों के लिए"],["Head massage and a treatment for dry or rough hair","ತಲೆ ಮಸಾಜ್ ಮತ್ತು ಒಣ ಕೂದಲಿಗೆ ಆರೈಕೆ","सिर की मालिश और रूखे बालों की देखभाल"],["New colour, streaks or grey cover","ಹೊಸ ಬಣ್ಣ, ಸ್ಟ್ರೀಕ್ಸ್ ಅಥವಾ ಬಿಳಿ ಕೂದಲು ಮುಚ್ಚಲು","नया रंग, स्ट्रीक्स या सफ़ेद बाल छुपाने के लिए"],["Makes frizzy hair smoother and easier to manage","ಸಿಕ್ಕಾದ ಕೂದಲನ್ನು ನಯವಾಗಿಸುತ್ತದೆ","उलझे बालों को मुलायम बनाता है"],["Cleaning, massage and a mask for your face","ಮುಖಕ್ಕೆ ಕ್ಲೀನಿಂಗ್, ಮಸಾಜ್ ಮತ್ತು ಮಾಸ್ಕ್","चेहरे की सफ़ाई, मालिश और मास्क"],["Talk about your skin before you choose a treatment","ಟ್ರೀಟ್‌ಮೆಂಟ್‌ಗೆ ಮೊದಲು ಚರ್ಮದ ಬಗ್ಗೆ ಮಾತನಾಡಿ","ट्रीटमेंट से पहले त्वचा के बारे में बात करें"],["Nail shaping and care for your hands","ಕೈ ಮತ್ತು ಉಗುರುಗಳ ಆರೈಕೆ","हाथों और नाखूनों की देखभाल"],["Nail shaping and care for your feet","ಕಾಲು ಮತ್ತು ಉಗುರುಗಳ ಆರೈಕೆ","पैरों और नाखूनों की देखभाल"],["For parties, functions and photos","ಪಾರ್ಟಿ, ಸಮಾರಂಭ ಮತ್ತು ಫೋಟೋಗಳಿಗೆ","पार्टी, समारोह और फ़ोटो के लिए"],["Tell us the look you want and we plan it with you","ನಿಮಗೆ ಬೇಕಾದ ಲುಕ್ ಹೇಳಿ, ಜೊತೆಗೆ ಯೋಜಿಸೋಣ","जो लुक चाहिए बताएँ, हम साथ में तय करेंगे"],["Tell us your wedding date and we plan it with you","ಮದುವೆಯ ದಿನಾಂಕ ಹೇಳಿ, ಜೊತೆಗೆ ಯೋಜಿಸೋಣ","शादी की तारीख़ बताएँ, हम साथ में तय करेंगे"],
["Talk to us","ನಮ್ಮೊಂದಿಗೆ ಮಾತನಾಡಿ","हमसे बात करें"],["Not sure what to choose?","ಯಾವುದು ಬೇಕೆಂದು ಗೊತ್ತಿಲ್ಲವೇ?","समझ नहीं आ रहा क्या चुनें?"],["Call us","ಕರೆ ಮಾಡಿ","कॉल करें"],["or","ಅಥವಾ","या"],["ask on WhatsApp","ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕೇಳಿ","व्हाट्सऐप पर पूछें"],[". We will help you.",". ನಾವು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ.","। हम मदद करेंगे।"],
["Choose a time →","ಸಮಯ ಆಯ್ಕೆ ಮಾಡಿ →","समय चुनें →"],["Next →","ಮುಂದೆ →","आगे →"],["← Back","← ಹಿಂದೆ","← पीछे"],["Confirm booking","ಬುಕಿಂಗ್ ಖಚಿತಪಡಿಸಿ","बुकिंग पक्की करें"],
["When would you like to come?","ಯಾವಾಗ ಬರುತ್ತೀರಿ?","आप कब आना चाहेंगे?"],["Earliest free time","ಮೊದಲು ಸಿಗುವ ಸಮಯ","सबसे पहला ख़ाली समय"],["Take this","ಇದನ್ನೇ ಆರಿಸಿ","यही चुनें"],["Or choose a day","ಅಥವಾ ದಿನ ಆಯ್ಕೆ ಮಾಡಿ","या दिन चुनें"],["Choose a day","ದಿನ ಆಯ್ಕೆ ಮಾಡಿ","दिन चुनें"],["More dates","ಇನ್ನಷ್ಟು ದಿನಗಳು","और तारीख़ें"],["Today","ಇಂದು","आज"],["Tomorrow","ನಾಳೆ","कल"],["Full","ಭರ್ತಿ","भरा"],["Closed","ಮುಚ್ಚಿದೆ","बंद"],["Morning","ಬೆಳಿಗ್ಗೆ","सुबह"],["Afternoon","ಮಧ್ಯಾಹ್ನ","दोपहर"],["Evening","ಸಂಜೆ","शाम"],["You chose","ನಿಮ್ಮ ಆಯ್ಕೆ","आपने चुना"],["+ Add a service","+ ಸೇವೆ ಸೇರಿಸಿ","+ सेवा जोड़ें"],
["Mon","ಸೋಮ","सोम"],["Tue","ಮಂಗಳ","मंगल"],["Wed","ಬುಧ","बुध"],["Thu","ಗುರು","गुरु"],["Fri","ಶುಕ್ರ","शुक्र"],["Sat","ಶನಿ","शनि"],["Sun","ಭಾನು","रवि"],
["Last step. Who is this booking for?","ಕೊನೆಯ ಹಂತ. ಯಾರಿಗಾಗಿ ಬುಕಿಂಗ್?","आख़िरी कदम। बुकिंग किसके लिए है?"],["Your name","ನಿಮ್ಮ ಹೆಸರು","आपका नाम"],["Mobile number","ಮೊಬೈಲ್ ಸಂಖ್ಯೆ","मोबाइल नंबर"],["Notes","ಟಿಪ್ಪಣಿ","नोट"],["More options: pay online, note, email copy, gift card","ಇನ್ನಷ್ಟು: ಆನ್‌ಲೈನ್ ಪಾವತಿ, ಟಿಪ್ಪಣಿ, ಇಮೇಲ್, ಗಿಫ್ಟ್ ಕಾರ್ಡ್","और विकल्प: ऑनलाइन भुगतान, नोट, ईमेल, गिफ्ट कार्ड"],["To pay at the salon","ಸಲೂನ್‌ನಲ್ಲಿ ಕೊಡಬೇಕಾದ್ದು","सैलून में देना है"],["Discount code","ರಿಯಾಯಿತಿ ಕೋಡ್","डिस्काउंट कोड"],["Payment","ಪಾವತಿ","भुगतान"],["Pay at the salon","ಸಲೂನ್‌ನಲ್ಲಿ ಪಾವತಿ","सैलून में भुगतान"],["Pay now online","ಈಗ ಆನ್‌ಲೈನ್ ಪಾವತಿ","अभी ऑनलाइन भुगतान"],["(optional)","(ಬೇಕಿದ್ದರೆ)","(ज़रूरी नहीं)"],["Email","ಇಮೇಲ್","ईमेल"],["(for your confirmation)","(ಬುಕಿಂಗ್ ವಿವರಕ್ಕೆ)","(बुकिंग की जानकारी के लिए)"],["Gift card code","ಗಿಫ್ಟ್ ಕಾರ್ಡ್ ಕೋಡ್","गिफ्ट कार्ड कोड"],["Apply","ಬಳಸಿ","लगाएँ"],["Please choose a service.","ದಯವಿಟ್ಟು ಸೇವೆ ಆಯ್ಕೆ ಮಾಡಿ.","कृपया सेवा चुनें।"],["Tap a service first.","ಮೊದಲು ಸೇವೆ ಆಯ್ಕೆ ಮಾಡಿ.","पहले सेवा चुनें।"],["Tap a time first.","ಮೊದಲು ಸಮಯ ಆಯ್ಕೆ ಮಾಡಿ.","पहले समय चुनें।"],["Coming with someone? Book yours first, then add theirs.","ಜೊತೆಗೆ ಯಾರಾದರೂ ಬರುತ್ತಾರೆಯೇ? ಮೊದಲು ನಿಮ್ಮದು ಬುಕ್ ಮಾಡಿ, ನಂತರ ಅವರದು.","कोई साथ आ रहा है? पहले अपनी बुकिंग करें, फिर उनकी।"],["Your booking","ನಿಮ್ಮ ಬುಕಿಂಗ್","आपकी बुकिंग"],["What","ಸೇವೆ","सेवा"],["When","ಯಾವಾಗ","कब"],["Where","ಎಲ್ಲಿ","कहाँ"],["Change","ಬದಲಿಸಿ","बदलें"],
["The price can be higher for long hair. We tell you before we start.","ಉದ್ದ ಕೂದಲಿಗೆ ಬೆಲೆ ಹೆಚ್ಚಾಗಬಹುದು. ಶುರು ಮಾಡುವ ಮೊದಲು ತಿಳಿಸುತ್ತೇವೆ.","लंबे बालों के लिए दाम ज़्यादा हो सकता है। शुरू करने से पहले बताएँगे।"],
["Only to send your booking details and a reminder.","ಬುಕಿಂಗ್ ವಿವರಕ್ಕಾಗಿ ಮಾತ್ರ.","सिर्फ़ बुकिंग की जानकारी के लिए।"],["Only to contact you about this booking.","ಈ ಬುಕಿಂಗ್ ಬಗ್ಗೆ ಸಂಪರ್ಕಿಸಲು ಮಾತ್ರ.","सिर्फ़ इस बुकिंग के बारे में संपर्क के लिए।"],
["Please type your name.","ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರು ಬರೆಯಿರಿ.","कृपया अपना नाम लिखें।"],["Please type your 10-digit mobile number.","ದಯವಿಟ್ಟು 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಬರೆಯಿರಿ.","कृपया अपना 10 अंकों का मोबाइल नंबर लिखें।"],
["You're booked","ನಿಮ್ಮ ಬುಕಿಂಗ್ ಆಗಿದೆ","आपकी बुकिंग हो गई"],["You're booked!","ನಿಮ್ಮ ಬುಕಿಂಗ್ ಆಗಿದೆ!","आपकी बुकिंग हो गई!"],["Add to calendar","ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ","कैलेंडर में जोड़ें"],["Tell the salon on WhatsApp","ಸಲೂನ್‌ಗೆ ವಾಟ್ಸಾಪ್ ಮಾಡಿ","सैलून को व्हाट्सऐप करें"],["Book for someone with you","ಜೊತೆಗೆ ಬರುವವರಿಗೆ ಬುಕ್ ಮಾಡಿ","साथ आने वाले के लिए बुक करें"],["Change or cancel","ಬದಲಿಸಿ ಅಥವಾ ರದ್ದು ಮಾಡಿ","बदलें या रद्द करें"],
["Change or cancel a visit","ಬುಕಿಂಗ್ ಬದಲಿಸಿ ಅಥವಾ ರದ್ದು ಮಾಡಿ","बुकिंग बदलें या रद्द करें"],["Booking number","ಬುಕಿಂಗ್ ಸಂಖ್ಯೆ","बुकिंग नंबर"],["Mobile number you booked with","ಬುಕ್ ಮಾಡಿದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ","जिस मोबाइल नंबर से बुक किया"],["Find my visit","ನನ್ನ ಬುಕಿಂಗ್ ಹುಡುಕಿ","मेरी बुकिंग ढूँढें"],["You can change or cancel here up to 4 hours before. After that, please call","4 ಗಂಟೆ ಮುಂಚೆಯವರೆಗೆ ಇಲ್ಲಿ ಬದಲಿಸಬಹುದು ಅಥವಾ ರದ್ದು ಮಾಡಬಹುದು. ನಂತರ ಕರೆ ಮಾಡಿ:","4 घंटे पहले तक यहाँ बदल या रद्द कर सकते हैं। उसके बाद कॉल करें:"],["Orders, passes and points","ಆರ್ಡರ್, ಪಾಸ್ ಮತ್ತು ಪಾಯಿಂಟ್‌ಗಳು","ऑर्डर, पास और पॉइंट"],["Sign in to see them all in one place.","ಎಲ್ಲವನ್ನೂ ಒಂದೇ ಕಡೆ ನೋಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.","सब एक जगह देखने के लिए साइन इन करें।"],["Your visit","ನಿಮ್ಮ ಬುಕಿಂಗ್","आपकी बुकिंग"],["Change time","ಸಮಯ ಬದಲಿಸಿ","समय बदलें"],["Cancel","ರದ್ದು ಮಾಡಿ","रद्द करें"],["Booked","ಬುಕ್ ಆಗಿದೆ","बुक है"],["Cancelled","ರದ್ದಾಗಿದೆ","रद्द"],["Cancel this visit?","ಈ ಬುಕಿಂಗ್ ರದ್ದು ಮಾಡಬೇಕೆ?","यह बुकिंग रद्द करें?"],["Yes, cancel","ಹೌದು, ರದ್ದು ಮಾಡಿ","हाँ, रद्द करें"],["Keep it","ಬೇಡ, ಇರಲಿ","नहीं, रहने दें"],["Your visit is cancelled.","ನಿಮ್ಮ ಬುಕಿಂಗ್ ರದ್ದಾಗಿದೆ.","आपकी बुकिंग रद्द हो गई।"],["Find another visit","ಬೇರೆ ಬುಕಿಂಗ್ ಹುಡುಕಿ","दूसरी बुकिंग ढूँढें"],
["Directions","ದಾರಿ","रास्ता"],["Call","ಕರೆ","कॉल"],["WhatsApp","ವಾಟ್ಸಾಪ್","व्हाट्सऐप"],["Add to bag","ಬ್ಯಾಗ್‌ಗೆ ಸೇರಿಸಿ","बैग में डालें"],["Questions","ಪ್ರಶ್ನೆಗಳು","सवाल"],["About us","ನಮ್ಮ ಬಗ್ಗೆ","हमारे बारे में"],["Passes and gift cards","ಪಾಸ್ ಮತ್ತು ಗಿಫ್ಟ್ ಕಾರ್ಡ್","पास और गिफ्ट कार्ड"],["Hair and skin care. Order here, collect and pay at the salon.","ಕೂದಲು ಮತ್ತು ಚರ್ಮದ ಆರೈಕೆ. ಇಲ್ಲಿ ಆರ್ಡರ್ ಮಾಡಿ, ಸಲೂನ್‌ನಲ್ಲಿ ಪಡೆದು ಹಣ ಕೊಡಿ.","बाल और त्वचा की देखभाल। यहाँ ऑर्डर करें, सैलून से लें और वहीं पैसे दें।"],
// Menu card
["Same as last time?","ಕಳೆದ ಬಾರಿಯಂತೆಯೇ?","पिछली बार जैसा ही?"],
["Who is it for?","ಯಾರಿಗಾಗಿ?","किसके लिए?"],
["Men","ಪುರುಷರು","पुरुष"],
["Women","ಮಹಿಳೆಯರು","महिला"],
["Tap what you want. You can choose up to 6.","ಬೇಕಾದ್ದನ್ನು ಒತ್ತಿ. 6 ರವರೆಗೆ ಆಯ್ಕೆ ಮಾಡಬಹುದು.","जो चाहिए उस पर टैप करें। 6 तक चुन सकते हैं।"],
["Haircut & beard","ಹೇರ್‌ಕಟ್ ಮತ್ತು ಗಡ್ಡ","हेयरकट और दाढ़ी"],
["Hair colour","ಕೂದಲಿಗೆ ಬಣ್ಣ","बालों का रंग"],
["Hair spa & head massage","ಹೇರ್ ಸ್ಪಾ ಮತ್ತು ತಲೆ ಮಸಾಜ್","हेयर स्पा और सिर की मालिश"],
["Hair treatments","ಕೂದಲಿನ ಟ್ರೀಟ್‌ಮೆಂಟ್","बालों के ट्रीटमेंट"],
["Haircut","ಹೇರ್‌ಕಟ್","हेयरकट"],
["Threading","ಥ್ರೆಡಿಂಗ್","थ्रेडिंग"],
["Waxing","ವ್ಯಾಕ್ಸಿಂಗ್","वैक्सिंग"],
["Clean-up & facial","ಕ್ಲೀನ್-ಅಪ್ ಮತ್ತು ಫೇಶಿಯಲ್","क्लीन-अप और फेशियल"],
["Jeannot advanced facials","ಜೀನೋ ಅಡ್ವಾನ್ಸ್ ಫೇಶಿಯಲ್","जीनो एडवांस फेशियल"],
["Nail extensions & art","ಉಗುರು ಎಕ್ಸ್‌ಟೆನ್ಶನ್ ಮತ್ತು ಆರ್ಟ್","नेल एक्सटेंशन और आर्ट"],
["Hair styling","ಹೇರ್ ಸ್ಟೈಲಿಂಗ್","हेयर स्टाइलिंग"],
["Hair & scalp treatments","ಕೂದಲು ಮತ್ತು ನೆತ್ತಿಯ ಟ್ರೀಟ್‌ಮೆಂಟ್","बाल और स्कैल्प ट्रीटमेंट"],
["De-tan","ಡಿ-ಟ್ಯಾನ್","डी-टैन"],
["Massage","ಮಸಾಜ್","मसाज"],
["Basic haircut","ಬೇಸಿಕ್ ಹೇರ್‌ಕಟ್","बेसिक हेयरकट"],
["Advanced haircut","ಅಡ್ವಾನ್ಸ್ ಹೇರ್‌ಕಟ್","एडवांस हेयरकट"],
["Shaving or beard trim","ಶೇವಿಂಗ್ ಅಥವಾ ಗಡ್ಡ ಟ್ರಿಮ್","शेविंग या दाढ़ी ट्रिम"],
["Hair wash","ಹೇರ್ ವಾಶ್","हेयर वॉश"],
["Full hair colour","ಪೂರ್ತಿ ಕೂದಲಿಗೆ ಬಣ್ಣ","पूरे बालों का रंग"],
["Advanced hair colour","ಅಡ್ವಾನ್ಸ್ ಹೇರ್ ಕಲರ್","एडवांस हेयर कलर"],
["Highlights, one foil","ಹೈಲೈಟ್ಸ್, ಒಂದು ಫಾಯಿಲ್","हाइलाइट्स, एक फॉयल"],
["Basic hair spa","ಬೇಸಿಕ್ ಹೇರ್ ಸ್ಪಾ","बेसिक हेयर स्पा"],
["Advanced hair spa","ಅಡ್ವಾನ್ಸ್ ಹೇರ್ ಸ್ಪಾ","एडवांस हेयर स्पा"],
["Head oil massage","ತಲೆಗೆ ಎಣ್ಣೆ ಮಸಾಜ್","सिर की तेल मालिश"],
["Hair botox","ಹೇರ್ ಬೊಟಾಕ್ಸ್","हेयर बोटॉक्स"],
["Nanoplastia","ನ್ಯಾನೋಪ್ಲಾಸ್ಟಿಯಾ","नैनोप्लास्टिया"],
["Anti-hairfall treatment","ಕೂದಲು ಉದುರುವಿಕೆ ಟ್ರೀಟ್‌ಮೆಂಟ್","बाल झड़ने का ट्रीटमेंट"],
["Anti-dandruff treatment","ತಲೆಹೊಟ್ಟು ಟ್ರೀಟ್‌ಮೆಂಟ್","रूसी का ट्रीटमेंट"],
["Bond repair treatment","ಬಾಂಡ್ ರಿಪೇರಿ ಟ್ರೀಟ್‌ಮೆಂಟ್","बॉन्ड रिपेयर ट्रीटमेंट"],
["Hair perming","ಹೇರ್ ಪರ್ಮಿಂಗ್","हेयर पर्मिंग"],
["Bangs cut","ಬ್ಯಾಂಗ್ಸ್ ಕಟ್","बैंग्स कट"],
["Eyebrow","ಹುಬ್ಬು","आइब्रो"],
["Upper lip","ಮೇಲ್ತುಟಿ","ऊपरी होंठ"],
["Lower lip","ಕೆಳತುಟಿ","निचला होंठ"],
["Chin","ಗಲ್ಲ","ठोड़ी"],
["Forehead","ಹಣೆ","माथा"],
["Full face","ಪೂರ್ತಿ ಮುಖ","पूरा चेहरा"],
["Full arms","ಪೂರ್ತಿ ಕೈ","पूरी बाँहें"],
["Half arms","ಅರ್ಧ ಕೈ","आधी बाँहें"],
["Underarms","ಕಂಕುಳು","अंडरआर्म्स"],
["Full legs","ಪೂರ್ತಿ ಕಾಲು","पूरे पैर"],
["Half legs","ಅರ್ಧ ಕಾಲು","आधे पैर"],
["Back","ಬೆನ್ನು","पीठ"],
["Front","ಮುಂಭಾಗ","आगे का हिस्सा"],
["Full body","ಪೂರ್ತಿ ದೇಹ","पूरा शरीर"],
["V","ವಿ","वी"],
["Side locks","ಸೈಡ್ ಲಾಕ್ಸ್","साइड लॉक्स"],
["Face and neck","ಮುಖ ಮತ್ತು ಕುತ್ತಿಗೆ","चेहरा और गर्दन"],
["Hands","ಕೈಗಳು","हाथ"],
["Legs","ಕಾಲುಗಳು","पैर"],
["Kanpeki clean-up","ಕಾನ್ಪೆಕಿ ಕ್ಲೀನ್-ಅಪ್","कानपेकी क्लीन-अप"],
["Jeannot clean-up","ಜೀನೋ ಕ್ಲೀನ್-ಅಪ್","जीनो क्लीन-अप"],
["Kanpeki Pro Merge","ಕಾನ್ಪೆಕಿ ಪ್ರೋ ಮರ್ಜ್","कानपेकी प्रो मर्ज"],
["Kanpeki Pro Matte","ಕಾನ್ಪೆಕಿ ಪ್ರೋ ಮ್ಯಾಟ್","कानपेकी प्रो मैट"],
["Kanpeki Pro Hydra","ಕಾನ್ಪೆಕಿ ಪ್ರೋ ಹೈಡ್ರಾ","कानपेकी प्रो हाइड्रा"],
["City Shield","ಸಿಟಿ ಶೀಲ್ಡ್","सिटी शील्ड"],
["Brilliant White","ಬ್ರಿಲಿಯಂಟ್ ವೈಟ್","ब्रिलियंट व्हाइट"],
["Hydra Boost","ಹೈಡ್ರಾ ಬೂಸ್ಟ್","हाइड्रा बूस्ट"],
["Instant Glow","ಇನ್‌ಸ್ಟಂಟ್ ಗ್ಲೋ","इंस्टेंट ग्लो"],
["Infinite Youth","ಇನ್ಫಿನಿಟ್ ಯೂತ್","इनफिनिट यूथ"],
["Shine Control","ಶೈನ್ ಕಂಟ್ರೋಲ್","शाइन कंट्रोल"],
["Basic manicure (Cafe)","ಬೇಸಿಕ್ ಮ್ಯಾನಿಕ್ಯೂರ್ (Cafe)","बेसिक मैनीक्योर (Cafe)"],
["Premium manicure (AVL)","ಪ್ರೀಮಿಯಂ ಮ್ಯಾನಿಕ್ಯೂರ್ (AVL)","प्रीमियम मैनीक्योर (AVL)"],
["Luxury manicure (Footlogix)","ಲಕ್ಷುರಿ ಮ್ಯಾನಿಕ್ಯೂರ್ (Footlogix)","लग्ज़री मैनीक्योर (Footlogix)"],
["Basic pedicure (Cafe)","ಬೇಸಿಕ್ ಪೆಡಿಕ್ಯೂರ್ (Cafe)","बेसिक पेडीक्योर (Cafe)"],
["Premium pedicure (AVL)","ಪ್ರೀಮಿಯಂ ಪೆಡಿಕ್ಯೂರ್ (AVL)","प्रीमियम पेडीक्योर (AVL)"],
["Luxury pedicure (Footlogix)","ಲಕ್ಷುರಿ ಪೆಡಿಕ್ಯೂರ್ (Footlogix)","लग्ज़री पेडीक्योर (Footlogix)"],
["Hands: cut and file","ಕೈ: ಉಗುರು ಕಟ್ ಮತ್ತು ಫೈಲ್","हाथ: नाखून कट और फाइल"],
["Feet: cut and file","ಕಾಲು: ಉಗುರು ಕಟ್ ಮತ್ತು ಫೈಲ್","पैर: नाखून कट और फाइल"],
["Acrylic extension","ಅಕ್ರಿಲಿಕ್ ಎಕ್ಸ್‌ಟೆನ್ಶನ್","एक्रिलिक एक्सटेंशन"],
["Gel extension","ಜೆಲ್ ಎಕ್ಸ್‌ಟೆನ್ಶನ್","जेल एक्सटेंशन"],
["Soft gel extension","ಸಾಫ್ಟ್ ಜೆಲ್ ಎಕ್ಸ್‌ಟೆನ್ಶನ್","सॉफ्ट जेल एक्सटेंशन"],
["Temporary extension","ತಾತ್ಕಾಲಿಕ ಎಕ್ಸ್‌ಟೆನ್ಶನ್","टेम्पररी एक्सटेंशन"],
["Extension refill","ಎಕ್ಸ್‌ಟೆನ್ಶನ್ ರೀಫಿಲ್","एक्सटेंशन रीफिल"],
["Gel polish","ಜೆಲ್ ಪಾಲಿಶ್","जेल पॉलिश"],
["Ombre nails","ಓಂಬ್ರೆ ನೇಲ್ಸ್","ओम्ब्रे नेल्स"],
["French nails","ಫ್ರೆಂಚ್ ನೇಲ್ಸ್","फ्रेंच नेल्स"],
["Chrome nails","ಕ್ರೋಮ್ ನೇಲ್ಸ್","क्रोम नेल्स"],
["Cat eye nails","ಕ್ಯಾಟ್ ಐ ನೇಲ್ಸ್","कैट आई नेल्स"],
["Nail art, one finger","ನೇಲ್ ಆರ್ಟ್, ಒಂದು ಬೆರಳು","नेल आर्ट, एक उँगली"],
["Extension removal","ಎಕ್ಸ್‌ಟೆನ್ಶನ್ ತೆಗೆಯುವುದು","एक्सटेंशन हटाना"],
["Gel polish removal","ಜೆಲ್ ಪಾಲಿಶ್ ತೆಗೆಯುವುದು","जेल पॉलिश हटाना"],
["Root touch-up","ರೂಟ್ ಟಚ್-ಅಪ್","रूट टच-अप"],
["Highlights","ಹೈಲೈಟ್ಸ್","हाइलाइट्स"],
["Balayage","ಬಾಲಯಾಜ್","बालायाज"],
["Hydrating hair spa","ಹೈಡ್ರೇಟಿಂಗ್ ಹೇರ್ ಸ್ಪಾ","हाइड्रेटिंग हेयर स्पा"],
["Colour protection hair spa","ಬಣ್ಣ ರಕ್ಷಿಸುವ ಹೇರ್ ಸ್ಪಾ","रंग बचाने वाला हेयर स्पा"],
["Repair hair spa","ರಿಪೇರಿ ಹೇರ್ ಸ್ಪಾ","रिपेयर हेयर स्पा"],
["Nourishing hair spa","ಪೋಷಣೆ ನೀಡುವ ಹೇರ್ ಸ್ಪಾ","पोषण देने वाला हेयर स्पा"],
["Wash and blast dry","ವಾಶ್ ಮತ್ತು ಬ್ಲಾಸ್ಟ್ ಡ್ರೈ","वॉश और ब्लास्ट ड्राई"],
["Straight blow dry","ಸ್ಟ್ರೇಟ್ ಬ್ಲೋ ಡ್ರೈ","स्ट्रेट ब्लो ड्राई"],
["Inward setting","ಒಳಮುಖ ಸೆಟ್ಟಿಂಗ್","अंदर की ओर सेटिंग"],
["Outward setting","ಹೊರಮುಖ ಸೆಟ್ಟಿಂಗ್","बाहर की ओर सेटिंग"],
["Sleek look (ironing)","ಸ್ಲೀಕ್ ಲುಕ್ (ಐರನಿಂಗ್)","स्लीक लुक (आयरनिंग)"],
["Tong curls","ಟಾಂಗ್ ಕರ್ಲ್ಸ್","टॉन्ग कर्ल्स"],
["Bond treatment","ಬಾಂಡ್ ಟ್ರೀಟ್‌ಮೆಂಟ್","बॉन्ड ट्रीटमेंट"],
["Dandruff control","ತಲೆಹೊಟ್ಟು ನಿಯಂತ್ರಣ","रूसी कंट्रोल"],
["Hair fall control","ಕೂದಲು ಉದುರುವಿಕೆ ನಿಯಂತ್ರಣ","बाल झड़ना कंट्रोल"],
["Head massage","ತಲೆ ಮಸಾಜ್","सिर की मालिश"],
["Foot massage","ಪಾದ ಮಸಾಜ್","पैरों की मालिश"],
["All your hair in one colour","ಎಲ್ಲಾ ಕೂದಲಿಗೆ ಒಂದೇ ಬಣ್ಣ","सारे बाल एक रंग में"],
["Price for one foil. We count the foils with you.","ಒಂದು ಫಾಯಿಲ್‌ನ ಬೆಲೆ. ನಿಮ್ಮೊಂದಿಗೆ ಎಣಿಸುತ್ತೇವೆ.","एक फॉयल का दाम। आपके साथ गिनेंगे।"],
["With any oil you like","ನಿಮಗೆ ಬೇಕಾದ ಎಣ್ಣೆಯಿಂದ","आपकी पसंद के तेल से"],
["Price depends on hair length","ಕೂದಲಿನ ಉದ್ದದ ಮೇಲೆ ಬೆಲೆ","दाम बालों की लंबाई पर"],
["Repairs damaged hair","ಹಾನಿಯಾದ ಕೂದಲನ್ನು ಸರಿಪಡಿಸುತ್ತದೆ","खराब बालों को ठीक करता है"],
["Makes hair wavy or curly","ಕೂದಲನ್ನು ಗುಂಗುರು ಮಾಡುತ್ತದೆ","बालों को घुंघराला बनाता है"],
["Scrub and face massage for dull, tired skin","ಮಂಕಾದ ಚರ್ಮಕ್ಕೆ ಸ್ಕ್ರಬ್ ಮತ್ತು ಮುಖದ ಮಸಾಜ್","बेजान त्वचा के लिए स्क्रब और चेहरे की मालिश"],
["Calming massage and clay mask for oily or acne-prone skin","ಎಣ್ಣೆ ಅಥವಾ ಮೊಡವೆ ಚರ್ಮಕ್ಕೆ ಮಸಾಜ್ ಮತ್ತು ಕ್ಲೇ ಮಾಸ್ಕ್","तैलीय या मुहाँसे वाली त्वचा के लिए मालिश और क्ले मास्क"],
["Adds moisture to dry skin","ಒಣ ಚರ್ಮಕ್ಕೆ ತೇವಾಂಶ","रूखी त्वचा को नमी"],
["Anti-pollution detox","ಮಾಲಿನ್ಯದಿಂದ ರಕ್ಷಣೆ, ಡಿಟಾಕ್ಸ್","प्रदूषण से बचाव, डिटॉक्स"],
["Instant whitening detox","ಇನ್‌ಸ್ಟಂಟ್ ವೈಟ್ನಿಂಗ್ ಡಿಟಾಕ್ಸ್","इंस्टेंट व्हाइटनिंग डिटॉक्स"],
["Hydrating and soothing","ತೇವಾಂಶ ಮತ್ತು ಶಾಂತತೆ","नमी और ठंडक"],
["Vitamin C brightening","ವಿಟಮಿನ್ ಸಿ ಹೊಳಪು","विटामिन सी से चमक"],
["Pro-collagen firming","ಪ್ರೋ-ಕೊಲಾಜೆನ್ ಫರ್ಮಿಂಗ್","प्रो-कोलेजन फर्मिंग"],
["Balancing and purifying","ಸಮತೋಲನ ಮತ್ತು ಶುದ್ಧೀಕರಣ","संतुलन और सफ़ाई"],
["With nail polish","ನೇಲ್ ಪಾಲಿಶ್ ಜೊತೆ","नेल पॉलिश के साथ"],
["Price for one finger","ಒಂದು ಬೆರಳಿನ ಬೆಲೆ","एक उँगली का दाम"],
["Soft, hand-painted colour","ಮೃದುವಾದ, ಕೈಯಿಂದ ಹಚ್ಚುವ ಬಣ್ಣ","हाथ से लगाया हल्का रंग"],
["Repairs and freshens tired hair","ದಣಿದ ಕೂದಲಿಗೆ ಹೊಸ ಜೀವ","थके बालों में नई जान"],
["Ends curved in","ತುದಿ ಒಳಕ್ಕೆ","सिरे अंदर की ओर"],
["Ends curved out","ತುದಿ ಹೊರಕ್ಕೆ","सिरे बाहर की ओर"],
["5 + 1 sittings","5 + 1 ಸಿಟ್ಟಿಂಗ್","5 + 1 सिटिंग"],
["The price is for one foil. We count the foils with you before we start.","ಇದು ಒಂದು ಫಾಯಿಲ್‌ನ ಬೆಲೆ. ಶುರು ಮಾಡುವ ಮೊದಲು ಎಣಿಸುತ್ತೇವೆ.","यह एक फॉयल का दाम है। शुरू करने से पहले गिनेंगे।"],
["The nail art price is for one finger.","ನೇಲ್ ಆರ್ಟ್ ಬೆಲೆ ಒಂದು ಬೆರಳಿಗೆ.","नेल आर्ट का दाम एक उँगली का है।"]
];
var P={"For example, Dhanu":["ಉದಾಹರಣೆಗೆ, ಧನು","जैसे, धनु"],"10-digit mobile number":["10 ಅಂಕಿಯ ಸಂಖ್ಯೆ","10 अंकों का नंबर"]};
var i=lang==="kn"?1:2,D={};W.forEach(function(w){D[w[0]]=w[i]});
var K=lang==="kn";
var DAYS=K?["ಭಾನುವಾರ","ಸೋಮವಾರ","ಮಂಗಳವಾರ","ಬುಧವಾರ","ಗುರುವಾರ","ಶುಕ್ರವಾರ","ಶನಿವಾರ"]:["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"],MON=K?["ಜನವರಿ","ಫೆಬ್ರವರಿ","ಮಾರ್ಚ್","ಏಪ್ರಿಲ್","ಮೇ","ಜೂನ್","ಜುಲೈ","ಆಗಸ್ಟ್","ಸೆಪ್ಟೆಂಬರ್","ಅಕ್ಟೋಬರ್","ನವೆಂಬರ್","ಡಿಸೆಂಬರ್"]:["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
"January February March April May June July August September October November December".split(" ").forEach(function(m,k){D[m.slice(0,3)]=MON[k]});
function day(s){return s.replace(/\b(Sun|Mon|Tues|Wednes|Thurs|Fri|Satur)day\b/g,function(m){return DAYS["SunMonTueWedThuFriSat".indexOf(m.slice(0,3))/3]}).replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g,function(m){return D[m.slice(0,3)]})}
// Sentences with numbers, names or times inside.
function time(s){return day(s).replace(/\bToday\b/,D.Today).replace(/\bTomorrow\b/,D.Tomorrow).replace(/(\d+) hours?\b/g,K?"$1 ಗಂಟೆ":"$1 घंटे").replace(/(\d+) min\b/g,K?"$1 ನಿಮಿಷ":"$1 मिनट")}
// "Chin waxing" = the word for chin + the word for waxing; the same for the other short patterns.
function two(a,k,h){return (D[a]||a)+" "+(K?k:h)}
var R=[
 [/^(.+) →$/,function(m,a){return a.split(" + ").map(tr).join(" + ")+" →"}],
 [/^(.+) \((men|women)\)$/,function(m,a,w){return tr(a)+" ("+D[w==="men"?"Men":"Women"]+")"}],
 [/^(.+) facial with algae mask$/,function(m,a){return two(a,"ಫೇಶಿಯಲ್, ಆಲ್ಗೆ ಮಾಸ್ಕ್ ಜೊತೆ","फेशियल, एल्गी मास्क के साथ")}],[/^(.+) facial$/,function(m,a){return two(a,"ಫೇಶಿಯಲ್","फेशियल")}],
 [/^(.+) waxing$/,function(m,a){return two(a,"ವ್ಯಾಕ್ಸಿಂಗ್","वैक्सिंग")}],[/^(.+) threading$/,function(m,a){return two(a,"ಥ್ರೆಡಿಂಗ್","थ्रेडिंग")}],[/^(.+) de-tan$/,function(m,a){return two(a,"ಡಿ-ಟ್ಯಾನ್","डी-टैन")}],
 [/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), (\d+) (\w{3})(, .*)?$/,function(m,a,b,c,d){return D[a]+", "+b+" "+(D[c]||c)+(d||"")}],
 [/^(\d+) services?$/,K?"$1 ಸೇವೆಗಳು":"$1 सेवाएँ"],[/^(\d+) chosen$/,K?"$1 ಆಯ್ಕೆ":"$1 चुने"],
 [/^From (₹[\d,]+)$/,K?"$1 ರಿಂದ":"$1 से"],
 [/^(\d+ hours?( \d+ min)?|\d+ min)( · (from )?(₹[\d,]+))?$/,function(m,a,b,c,f,p){return time(a)+(p?" · "+(f?(K?p+" ರಿಂದ":p+" से"):p):"")}],
 [/^(Today|Tomorrow|.*), (\d+(:\d+)? [AP]M)$/,function(m){return time(m)}],
 [/^Done by about (.*)$/,K?"ಸುಮಾರು $1 ಕ್ಕೆ ಮುಗಿಯುತ್ತದೆ":"लगभग $1 तक पूरा"],
 [/^Now tap a time for (.*)$/,function(m,d){d=d==="today"?D.Today:d==="tomorrow"?D.Tomorrow:day(d);return K?d+": ಸಮಯ ಆಯ್ಕೆ ಮಾಡಿ":d+": समय चुनें"}],
 [/^No account needed\. You can change or cancel free up to (\d+) hours before\.$/,K?"ಖಾತೆ ಬೇಕಿಲ್ಲ. $1 ಗಂಟೆ ಮುಂಚೆಯವರೆಗೆ ಉಚಿತವಾಗಿ ಬದಲಿಸಬಹುದು ಅಥವಾ ರದ್ದು ಮಾಡಬಹುದು.":"अकाउंट की ज़रूरत नहीं। $1 घंटे पहले तक मुफ़्त में बदल या रद्द कर सकते हैं।"],
 [/^No account needed\. This visit is soon: you can cancel here for (\d+) minutes after booking\. After that, please call us\.$/,K?"ಖಾತೆ ಬೇಕಿಲ್ಲ. ಬುಕ್ ಮಾಡಿದ $1 ನಿಮಿಷದೊಳಗೆ ಇಲ್ಲಿ ರದ್ದು ಮಾಡಬಹುದು. ನಂತರ ಕರೆ ಮಾಡಿ.":"अकाउंट की ज़रूरत नहीं। बुकिंग के $1 मिनट तक यहाँ रद्द कर सकते हैं। उसके बाद कॉल करें।"],
 [/^(₹[\d,]+) at the salon$/,K?"$1 ಸಲೂನ್‌ನಲ್ಲಿ":"$1 सैलून में"],
 [/^· (₹[\d,]+) to pay at the salon$/,K?"· $1 ಸಲೂನ್‌ನಲ್ಲಿ":"· $1 सैलून में"],
 [/^Please come on time and tell us your name\. You can change or cancel free up to (\d+) hours before\.$/,K?"ದಯವಿಟ್ಟು ಸಮಯಕ್ಕೆ ಬಂದು ನಿಮ್ಮ ಹೆಸರು ಹೇಳಿ. $1 ಗಂಟೆ ಮುಂಚೆಯವರೆಗೆ ಉಚಿತವಾಗಿ ಬದಲಿಸಬಹುದು ಅಥವಾ ರದ್ದು ಮಾಡಬಹುದು.":"कृपया समय पर आएँ और अपना नाम बताएँ। $1 घंटे पहले तक मुफ़्त में बदल या रद्द कर सकते हैं।"],
 [/^Please come on time and tell us your name\. To cancel, use the button below in the next (\d+) minutes\. After that, call us\.$/,K?"ದಯವಿಟ್ಟು ಸಮಯಕ್ಕೆ ಬಂದು ನಿಮ್ಮ ಹೆಸರು ಹೇಳಿ. ರದ್ದು ಮಾಡಲು ಮುಂದಿನ $1 ನಿಮಿಷದಲ್ಲಿ ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿ. ನಂತರ ಕರೆ ಮಾಡಿ.":"कृपया समय पर आएँ और अपना नाम बताएँ। रद्द करने के लिए अगले $1 मिनट में नीचे का बटन दबाएँ। उसके बाद कॉल करें।"]
];
function tr(s){var t=s.trim().replace(/\u2019/g,"'");if(!t)return s;var x=D[t];if(!x)for(var n=0;n<R.length;n++)if(R[n][0].test(t)){x=t.replace(R[n][0],R[n][1]);break}
  if(!x&&t.indexOf(" + ")>0&&/ · /.test(t)||!x&&/^[A-Z][^·]* · \d/.test(t)){var c=t.indexOf(" · "),names=t.slice(0,c).split(" + ");if(names.every(function(y){return tr(y)!==y}))x=names.map(tr).join(" + ")+" · "+tr(t.slice(c+3))}
  return x?s.replace(s.trim(),function(){return x}):s}
function walk(root){if(root.nodeType===3){one(root);return}if(root.nodeType!==1||/^(SCRIPT|STYLE|TEXTAREA)$/.test(root.tagName)||root.closest(".langbar"))return;
  var w=document.createTreeWalker(root,4),n;while(n=w.nextNode())if(!/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.tagName)&&!n.parentNode.closest(".langbar"))one(n);
  [root].concat([].slice.call(root.querySelectorAll("[placeholder]"))).forEach(function(e){var p=e.getAttribute("placeholder");if(p&&P[p])e.setAttribute("placeholder",P[p][i-1])})}
function one(n){var a=n.nodeValue,b=tr(a);if(a!==b)n.nodeValue=b}
function bar(){var host=document.querySelector(".wiztop")||document.querySelector("#app");if(!host)return;var d=document.createElement("div");d.className="langbar";d.setAttribute("role","group");d.setAttribute("aria-label","Language");
  d.innerHTML=[["en","English"],["kn","ಕನ್ನಡ"],["hi","हिन्दी"]].map(function(l){return '<button type="button" lang="'+l[0]+'" data-lang="'+l[0]+'" aria-pressed="'+(l[0]===lang)+'">'+l[1]+"</button>"}).join("");
  if(host.id==="app")host.parentNode.insertBefore(d,host);else host.appendChild(d);
  d.addEventListener("click",function(e){var b=e.target.closest("[data-lang]");if(!b||b.dataset.lang===lang)return;try{localStorage.setItem(KEY,b.dataset.lang)}catch(x){}var u=new URL(location.href);u.searchParams.delete("lang");if(document.getElementById("booking"))u.hash="booking";history.replaceState(history.state,"",u);location.reload()})}
bar();
if(lang!=="en"){document.documentElement.lang=lang;walk(document.body);
  new MutationObserver(function(l){l.forEach(function(m){if(m.type==="characterData")one(m.target);else m.addedNodes.forEach(walk)})}).observe(document.body,{subtree:true,childList:true,characterData:true})}
window.NDDLang={get:function(){return lang},tr:tr};
})();
