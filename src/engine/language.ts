import type {Language} from './aiAssist';
export type UiLanguage='en'|'hi';
const copy:Record<string,[string,string?]>= {
'Concern not specified':['समस्या अभी नहीं चुनी गई','Concern abhi select nahi kiya'],
'Your orders':['आपके ऑर्डर'],'Select an order to get support.':['सहायता के लिए ऑर्डर चुनें।'],'Report an issue':['समस्या बताएं'],'Choose what went wrong with your order.':['बताएं कि आपके ऑर्डर में क्या समस्या हुई।'],'Get help with this order':['इस ऑर्डर के लिए सहायता लें'],'What happened?':['क्या हुआ?'],'Food safety or health concern':['खाद्य सुरक्षा या स्वास्थ्य संबंधी समस्या','Food safety ya health ki problem'],'Wrong item':['गलत आइटम','Galat item'],'Missing item':['आइटम नहीं मिला','Item nahi mila'],'Packaging issue':['पैकेजिंग की समस्या','Packaging ki problem'],'Continue to chat':['चैट शुरू करें'],'Talk to a person':['किसी व्यक्ति से बात करें','Kisi insaan se baat karein'],'Support chat':['सहायता चैट'],'Back to orders':['ऑर्डर पर वापस जाएं'],'Order selected':['चुना गया ऑर्डर'],'Concern':['समस्या'],'Support assistant':['सहायता सहायक'],'Human reviewer':['मानव समीक्षक'],'Demo':['डेमो'],'Today · Simulated IST':['आज · काल्पनिक भारतीय समय'],'Sent':['भेजा गया'],'Sample':['नमूना'],'ORDER RECEIPT':['ऑर्डर रसीद'],'SAMPLE':['नमूना'],'Total':['कुल'],'Illustrative receipt · Not a verified bill':['नमूना रसीद · सत्यापित बिल नहीं'],'Sample photo · Not live verification':['नमूना फ़ोटो · वास्तविक सत्यापन नहीं'],'Simulated refund':['काल्पनिक रिफंड','Demo refund'],'Refund not approved':['रिफंड स्वीकृत नहीं हुआ'],'Was your problem solved?':['क्या आपकी समस्या हल हुई?','Kya aapki problem solve hui?'],'A person reviews every appeal.':['हर अपील की समीक्षा एक व्यक्ति करता है।'],'Priority specialist review':['प्राथमिकता विशेषज्ञ समीक्षा'],'Review requested':['समीक्षा का अनुरोध किया गया'],'Priority queue · Wait unavailable':['प्राथमिकता कतार · प्रतीक्षा समय उपलब्ध नहीं'],'No real support request has been sent.':['वास्तविक सहायता अनुरोध नहीं भेजा गया है।'],'View case timeline':['केस का समयक्रम देखें'],'Reviewer rationale:':['समीक्षक का कारण:'],'Review queued':['समीक्षा कतार में'],'Reviewer requested evidence':['समीक्षक ने प्रमाण मांगा'],'Missing item selected':['गायब आइटम चुना गया'],'Sample bill selected':['नमूना बिल चुना गया'],'Available sample photo':['उपलब्ध नमूना फ़ोटो'],'Sample photo selected':['नमूना फ़ोटो चुनी गई'],'✓ Selected':['✓ चुना गया'],'Share bill':['बिल साझा करें'],'Share missing item':['गायब आइटम साझा करें'],'Confirm one missing item':['एक गायब आइटम की पुष्टि करें'],'Share available photo':['उपलब्ध फ़ोटो साझा करें'],'Share photo':['फ़ोटो साझा करें'],'I don\'t have the bill':['मेरे पास बिल नहीं है'],'I can\'t provide another photo':['मैं दूसरी फ़ोटो नहीं दे सकता'],'I can\'t confirm quantity':['मैं मात्रा की पुष्टि नहीं कर सकता'],'I can\'t provide a photo':['मैं फ़ोटो नहीं दे सकता'],'Yes':['हाँ'],'No, talk to a person':['नहीं, किसी व्यक्ति से बात करें'],'Appeal this decision':['इस निर्णय की अपील करें'],'Available sample receipt':['उपलब्ध नमूना रसीद'],'Share with reviewer':['समीक्षक को साझा करें'],'I have no additional evidence':['मेरे पास अतिरिक्त प्रमाण नहीं है'],'Demo notification saved':['डेमो सूचना सेटिंग सहेजी गई'],'Notify me':['मुझे सूचित करें'],'Customer-confirmed resolution':['ग्राहक ने समाधान की पुष्टि की'],'Awaiting your evidence · Human team':['आपके प्रमाण की प्रतीक्षा · मानव टीम'],'Human review queued · Demo only':['मानव समीक्षा कतार में · केवल डेमो'],'Type your message...':['अपना संदेश लिखें...'],'Waiting for reply...':['उत्तर की प्रतीक्षा...'],'Case study views':['केस स्टडी के दृश्य'],'Customer Support':['ग्राहक सहायता'],'Reviewer Console':['समीक्षक कंसोल'],'Evaluation':['मूल्यांकन'],'Demo order':['डेमो ऑर्डर'],'Veg Hakka Noodles':['वेज हक्का नूडल्स'],'Chicken Biryani':['चिकन बिरयानी'],'Paneer Wrap':['पनीर रैप'],'Masala Dosa':['मसाला डोसा'],'Veg Biryani':['वेज बिरयानी'],'Paneer Tikka':['पनीर टिक्का'],
"I'm sorry an item was missing.":['माफ़ कीजिए, आपका एक आइटम नहीं मिला।','Sorry, aapka ek item missing tha.'],
"I'm sorry about the packaging issue.":['पैकेजिंग की समस्या के लिए माफ़ कीजिए।','Packaging ki problem ke liye sorry.'],
"I'm sorry you received the wrong item.":['माफ़ कीजिए, आपको गलत आइटम मिला।','Sorry, aapko galat item mila.'],
"Please select the missing item below. A photo isn't required.":['नीचे गायब आइटम चुनें। फ़ोटो ज़रूरी नहीं है।','Neeche missing item select karein. Photo zaroori nahi hai.'],
"Could you share a photo of the packaging?":['क्या आप पैकेजिंग की फ़ोटो साझा कर सकते हैं?','Kya aap packaging ki photo share kar sakte hain?'],
"Could you share a clear photo of what you received?":['क्या आप मिले हुए सामान की साफ़ फ़ोटो साझा कर सकते हैं?','Jo item mila hai, kya uski clear photo share kar sakte hain?'],
"Thanks for confirming which item was missing.":['गायब आइटम की पुष्टि के लिए धन्यवाद।','Missing item confirm karne ke liye thanks.'],
"Thank you for sharing the sample photo.":['नमूना फ़ोटो साझा करने के लिए धन्यवाद।','Sample photo share karne ke liye thanks.'],
"Could you share the order receipt so we can check which item was charged?":['क्या आप ऑर्डर रसीद साझा करेंगे ताकि हम भुगतान वाले आइटम की जांच कर सकें?','Order receipt share karenge, taaki hum charged item check kar saken?'],
"Could you share the bill or package label so we can match this packaging incident to your order?":['क्या आप बिल या पैकेट का लेबल साझा करेंगे, ताकि हम इसे ऑर्डर से मिला सकें?','Bill ya package label share karein, taaki order se match kar saken.'],
"Could you also share the bill or packaging label?":['क्या आप बिल या पैकेट का लेबल भी साझा कर सकते हैं?','Kya aap bill ya packaging label bhi share kar sakte hain?'],
"I still couldn't verify the claim from the recorded information.":['दर्ज जानकारी से अभी भी शिकायत की पुष्टि नहीं हो सकी।','Recorded details se abhi bhi claim verify nahi hua.'],
"Can you confirm that exactly one unit of the selected item was missing?":['क्या आप पुष्टि कर सकते हैं कि चुने हुए आइटम की एक ही इकाई गायब थी?','Kya aap confirm kar sakte hain ki selected item ka exactly ek unit missing tha?'],
"Can you show the damaged seal or spilled packaging more clearly?":['क्या आप टूटी सील या खराब पैकेजिंग और साफ़ दिखा सकते हैं?','Kya aap damaged seal ya spillage aur clearly dikha sakte hain?'],
"Could you share another photo showing both the item and its packaging?":['क्या आप आइटम और पैकेजिंग दोनों वाली एक और फ़ोटो साझा कर सकते हैं?','Kya aap item aur packaging dono dikhane wali ek aur photo share kar sakte hain?'],
"We're sending this to a specialist team right away.":['हम तुरंत यह मामला विशेषज्ञ टीम को भेज रहे हैं (डेमो)।','Hum abhi aapka case specialist team ko bhej rahe hain (demo).'],
"I couldn't confirm the issue after 2 questions. I'm forwarding your case for human review.":['दो सवालों के बाद भी पुष्टि नहीं हुई। आपका केस मानव समीक्षा के लिए भेजा जा रहा है।','2 questions ke baad bhi issue confirm nahi hua. Case human review ke liye bhej raha hoon.'],
"I've requested a person to review your case.":['मैंने एक व्यक्ति से आपके केस की समीक्षा का अनुरोध किया है।','Maine aapke case ke liye human review request ki hai.'],
"The demo records confirm you're eligible for a simulated refund.":['डेमो रिकॉर्ड के अनुसार आप काल्पनिक रिफंड के पात्र हैं।','Demo records ke mutabik aap simulated refund ke liye eligible hain.'],
"We couldn't approve this refund. Here's the reason and how to appeal.":['हम रिफंड स्वीकृत नहीं कर सके। यह कारण और अपील का तरीका है।','Refund approve nahi ho saka. Yahan reason aur appeal ka option hai.'],
"Thank you for confirming. Your simulated case is now marked resolved.":['पुष्टि के लिए धन्यवाद। आपका डेमो केस हल हुआ चिह्नित कर दिया गया है।','Confirm karne ke liye thanks. Demo case resolved mark ho gaya hai.'],
"I understand your concern. Please use the evidence option below so we can check it.":['मैं आपकी समस्या समझता हूँ। जांच के लिए नीचे प्रमाण का विकल्प इस्तेमाल करें।','Aapki problem samajh gaya. Check karne ke liye neeche evidence option use karein.'],
"Your update is saved for the reviewer. Your case stays with the human team.":['अपडेट समीक्षक के लिए सहेजा गया। केस मानव टीम के पास रहेगा।','Aapka update reviewer ke liye save hai. Case human team ke paas rahega.'],
"Notification preference saved in this demo. No external message will be sent.":['डेमो में सूचना की पसंद सहेजी गई। कोई बाहरी संदेश नहीं भेजा जाएगा।','Demo notification preference save hai. Koi external message nahi bheja jayega.'],
"A human reviewer approved your simulated refund.":['मानव समीक्षक ने आपका काल्पनिक रिफंड स्वीकृत किया।','Human reviewer ne aapka demo refund approve kiya.'],
"A human reviewer could not approve this refund.":['मानव समीक्षक रिफंड स्वीकृत नहीं कर सके।','Human reviewer refund approve nahi kar sake.'],
"A human reviewer requested more evidence.":['मानव समीक्षक ने और प्रमाण मांगे हैं।','Human reviewer ne aur evidence manga hai.'],
'Independent concept. Not affiliated with Zomato. Simulated data.':['स्वतंत्र अवधारणा। Zomato से संबद्ध नहीं। काल्पनिक डेटा।'],
'Resolution & Trust · independent case study':['समाधान और भरोसा · स्वतंत्र केस स्टडी'],
'Demo replies · Live AI not connected':['डेमो उत्तर · लाइव AI जुड़ा नहीं है'],
'AI advisory enabled · Rules decide':['AI सलाह सक्रिय · नियम निर्णय लेते हैं'],
'Checking with AI…':['AI से जांच हो रही है…'],
'Enter private demo access code':['निजी डेमो एक्सेस कोड डालें'],
'Enable live AI':['लाइव AI चालू करें'],'Disable live AI':['लाइव AI बंद करें'],
'Issue raised':['समस्या दर्ज हुई'],'Human review requested':['मानव समीक्षा का अनुरोध'],'Recorded sample evidence shared':['नमूना प्रमाण साझा किया'],'Simulated resolution issued':['काल्पनिक समाधान जारी'],'Decision not approved':['निर्णय स्वीकृत नहीं हुआ'],'Customer requested a person':['ग्राहक ने मानव सहायता मांगी'],
};
export function tr(text:string,language:Language):string {
  if(language==='en')return text;
  if(copy[text])return (language==='hi'?copy[text][0]:copy[text][1])??text;
  const clarification=text.match(/^(.*)\nClarification (\d) of 2$/s);
  if(clarification)return tr(clarification[1],language)+'\n'+(language==='hi'?'स्पष्टीकरण '+clarification[2]+'/2':'Clarification '+clarification[2]+'/2');
  if(text.startsWith('Affected quantity: '))return (language==='hi'?'प्रभावित मात्रा: ':'Affected quantity: ')+text.slice(19);
  if(text.startsWith('Missing: '))return (language==='hi'?'गायब: ':'Missing: ')+text.slice(9);
  return text;
}
Object.assign(copy,{
'Qty':['मात्रा'],'Order':['ऑर्डर'],'Case':['केस'],'Rule':['नियम'],'Policy clause':['नीति धारा (डेमो)'],'Appeal available':['अपील उपलब्ध'],'Refund ETA 2–3 days (demo assumption)':['रिफंड का अनुमान 2–3 दिन (डेमो मान्यता)'],'Checked: verified demo order and prior refund record.':['जांच: सत्यापित डेमो ऑर्डर और पहले के रिफंड का रिकॉर्ड।'],'Your case details and messages are retained locally in this demo, so you would not need to repeat them.':['इस डेमो में केस और संदेश स्थानीय रूप से सहेजे हैं, ताकि आपको दोहराना न पड़े।'],'About 20 min (demo assumption)':['लगभग 20 मिनट (डेमो मान्यता)'],'1 missing · Qty ordered':['1 गायब · ऑर्डर की मात्रा'],'Refund for 1 missing unit, not the whole order.':['एक गायब आइटम का रिफंड, पूरे ऑर्डर का नहीं।'],'Only the original demo photo is available; resubmitting does not verify the complaint.':['केवल मूल डेमो फ़ोटो उपलब्ध है; दोबारा भेजना शिकायत का सत्यापन नहीं है।'],'Illustrative order photo, not proof of package damage. The recorded demo incident and receipt determine eligibility.':['यह नमूना फ़ोटो पैकेट खराब होने का प्रमाण नहीं है। दर्ज डेमो घटना और रसीद से पात्रता तय होती है।'],'If you are in immediate danger, contact local emergency services. This demo cannot arrange emergency help.':['यदि तुरंत खतरा है, स्थानीय आपातकालीन सेवा से संपर्क करें। यह डेमो आपातकालीन मदद नहीं दे सकता।'],
'Your concern needs priority review by a specialist.':['आपके मामले की विशेषज्ञ द्वारा प्राथमिकता समीक्षा आवश्यक है।'],'We have requested a person to review your case.':['आपके केस की मानव समीक्षा का अनुरोध किया गया है।'],'A person will review your case again.':['एक व्यक्ति फिर से आपके केस की समीक्षा करेगा।'],'We could not confirm the issue after two questions. A person will review it.':['दो प्रश्नों के बाद भी समस्या की पुष्टि नहीं हुई। एक व्यक्ति समीक्षा करेगा।'],'We need one more detail to understand your issue.':['समस्या समझने के लिए एक और जानकारी चाहिए।'],'A person needs to check this case.':['इस केस की जांच एक व्यक्ति को करनी होगी।'],'The order and required evidence support this simulated resolution.':['ऑर्डर और ज़रूरी प्रमाण इस काल्पनिक समाधान का समर्थन करते हैं।'],'Verified order records do not support this refund request.':['सत्यापित ऑर्डर रिकॉर्ड इस रिफंड अनुरोध का समर्थन नहीं करते।'],'We need one more detail to confirm your issue.':['समस्या की पुष्टि के लिए एक और जानकारी चाहिए।'],'A person will review the details.':['एक व्यक्ति जानकारी की समीक्षा करेगा।'],'A person will review your case. We have already asked two questions.':['एक व्यक्ति आपके केस की समीक्षा करेगा। दो प्रश्न पहले ही पूछे गए हैं।'],'The verified demo records show a refund was already issued for this item.':['सत्यापित डेमो रिकॉर्ड के अनुसार इस आइटम पर रिफंड पहले ही जारी हुआ था।'],
'Synthetic order/received-item record confirms a different dish.':['काल्पनिक ऑर्डर और प्राप्त आइटम के रिकॉर्ड से अलग डिश की पुष्टि हुई।'],'Synthetic item reconciliation confirms one of two Paneer Wraps was missing.':['काल्पनिक आइटम रिकॉर्ड से दो में से एक पनीर रैप गायब होने की पुष्टि हुई।'],'Synthetic packaging incident record matches the selected order and sample receipt.':['काल्पनिक पैकेजिंग घटना का रिकॉर्ड चुने हुए ऑर्डर और नमूना रसीद से मेल खाता है।'],'Synthetic payment history confirms a refund was already recorded for this claim.':['काल्पनिक भुगतान इतिहास में इस अनुरोध का रिफंड पहले से दर्ज है।'],'Recorded evidence is insufficient to verify this claim.':['दर्ज प्रमाण इस शिकायत की पुष्टि के लिए पर्याप्त नहीं हैं।'],
'AI requested · Rules decide':['AI अनुरोध सक्रिय · नियम निर्णय लेते हैं'],'Gemini advisory received · Rules decide':['Gemini सलाह प्राप्त हुई · नियम निर्णय लेते हैं'],'AI unavailable · Safe fallback':['AI उपलब्ध नहीं · सुरक्षित वैकल्पिक प्रक्रिया'],
"I want to appeal this decision.":['मैं इस निर्णय की अपील करना चाहता हूँ।','Main is decision ko appeal karna chahta hoon.'],"No, my problem is not solved.":['नहीं, मेरी समस्या हल नहीं हुई।','Nahi, meri problem solve nahi hui.'],"Yes, my problem was solved.":['हाँ, मेरी समस्या हल हो गई।','Haan, meri problem solve ho gayi.'],"I have shared the sample bill.":['मैंने नमूना बिल साझा किया है।','Maine sample bill share kiya hai.'],"This is the only sample photo available.":['केवल यही नमूना फ़ोटो उपलब्ध है।','Sirf yahi sample photo available hai.'],"I don't have the bill or label.":['मेरे पास बिल या लेबल नहीं है।','Mere paas bill ya label nahi hai.'],"I can't provide another photo.":['मैं दूसरी फ़ोटो नहीं दे सकता।','Main doosri photo nahi de sakta.'],"I can't provide a photo.":['मैं फ़ोटो नहीं दे सकता।','Main photo nahi de sakta.'],"Yes, exactly one item was missing.":['हाँ, ठीक एक आइटम गायब था।','Haan, exactly ek item missing tha.'],"I can't confirm the quantity.":['मैं मात्रा की पुष्टि नहीं कर सकता।','Main quantity confirm nahi kar sakta.'],
});

Object.assign(copy,{
'I have shared the sample photo.':['मैंने नमूना फ़ोटो साझा की है।','Maine sample photo share ki hai.'],
'Here is my available sample receipt.':['यह मेरी उपलब्ध नमूना रसीद है।','Ye meri available sample receipt hai.'],
"I don't have any additional evidence.":['मेरे पास अतिरिक्त प्रमाण नहीं हैं।','Mere paas aur evidence nahi hai.'],
'Clarification 1':['स्पष्टीकरण 1'],'Clarification 2':['स्पष्टीकरण 2'],
'Sample bill shared; assessed against synthetic records':['नमूना बिल साझा हुआ; काल्पनिक रिकॉर्ड से जांच की गई।'],
'Missing item selected (photo optional)':['गायब आइटम चुना गया (फ़ोटो वैकल्पिक)'],
'Customer confirmed resolution':['ग्राहक ने समाधान की पुष्टि की'],
});

Object.assign(copy,{"Private AI demo: only use synthetic complaint text and sample photos. They are sent to the AI provider when enabled.":["निजी AI डेमो: केवल काल्पनिक शिकायत और नमूना फ़ोटो इस्तेमाल करें। सक्रिय करने पर इन्हें AI प्रदाता को भेजा जाता है।"]});
Object.assign(copy,{
'Select the missing item and quantity. No photo or paper bill is needed.':['गायब आइटम और मात्रा चुनें। फ़ोटो या बिल की ज़रूरत नहीं है।','Missing item aur quantity select karein. Photo ya paper bill ki zaroorat nahi hai.'],
'Was the tamper-evident seal broken?':['क्या पैकेट की सुरक्षा सील टूटी हुई थी?','Kya package ki safety seal tooti hui thi?'],
'I am checking the simulated kitchen record. No photo or bill is needed.':['मैं काल्पनिक किचन रिकॉर्ड देख रहा हूँ। फ़ोटो या बिल ज़रूरी नहीं।','Main demo kitchen record check kar raha hoon. Photo ya bill zaroori nahi hai.'],
'The simulated kitchen record confirms your claim.':['काल्पनिक किचन रिकॉर्ड आपकी शिकायत की पुष्टि करता है।','Demo kitchen record aapki complaint confirm karta hai.'],
'Your claim qualifies under the simulated goodwill policy.':['आपका अनुरोध काल्पनिक सद्भावना नीति के तहत पात्र है।','Aapka claim demo goodwill policy ke under eligible hai.'],
'Select missing item and quantity':['गायब आइटम और मात्रा चुनें'],'Missing quantity':['गायब मात्रा'],'Confirm missing quantity':['गायब मात्रा की पुष्टि करें'],'No photo or paper bill needed.':['फ़ोटो या कागज़ी बिल ज़रूरी नहीं है।'],
'Yes, broken':['हाँ, टूटी थी'],'No, intact':['नहीं, सही थी'],'No seal':['सील नहीं थी'],'Seal was broken':['सील टूटी थी','Seal tooti thi'],'Seal was intact':['सील सही थी','Seal theek thi'],'There was no seal':['सील नहीं थी','Seal nahi thi'],
'Checking the simulated kitchen record.':['काल्पनिक किचन रिकॉर्ड की जांच हो रही है।'],'60-second partner ping · accelerated demo':['60 सेकंड का पार्टनर अनुरोध · तेज़ डेमो'],
'Eligible for a simulated goodwill refund under the demo policy.':['डेमो नीति के तहत काल्पनिक सद्भावना रिफंड के पात्र हैं।'],
'The simulated kitchen record confirms the selected missing quantity.':['काल्पनिक किचन रिकॉर्ड चुनी हुई गायब मात्रा की पुष्टि करता है।'],
'The demo kitchen response timed out. A capped goodwill refund is offered, not verified proof.':['डेमो किचन से समय पर उत्तर नहीं मिला। सीमित सद्भावना रिफंड दिया गया है, यह सत्यापन नहीं है।'],
'The demo monthly automatic refund limit has been reached. A person will review your claim.':['डेमो मासिक ऑटो रिफंड सीमा पूरी हुई। एक व्यक्ति शिकायत की समीक्षा करेगा।'],
'A person will review this high-value order.':['इस अधिक मूल्य वाले ऑर्डर की मानव समीक्षा होगी।'],
'A person will review the order and claim history.':['एक व्यक्ति ऑर्डर और शिकायतों के रिकॉर्ड की समीक्षा करेगा।'],
'The kitchen record disputes the claim. A person will review both sides.':['किचन रिकॉर्ड शिकायत से मेल नहीं खाता। एक व्यक्ति दोनों पक्षों की समीक्षा करेगा।'],
'The selected quantity exceeds the kitchen confirmation. A person will review it.':['चुनी मात्रा किचन की पुष्टि से अधिक है। मानव समीक्षा होगी।'],
'A simulated refund is already recorded for this order. You can appeal.':['इस ऑर्डर पर काल्पनिक रिफंड पहले से दर्ज है। आप अपील कर सकते हैं।'],
'Broken seal reported. Priority safety review requested.':['टूटी सील की सूचना मिली। प्राथमिकता सुरक्षा समीक्षा का अनुरोध किया गया।'],
'Only the selected missing quantity is included.':['केवल चुनी गई गायब मात्रा शामिल है।'],
'10–15 min (demo target)':['10–15 मिनट (डेमो लक्ष्य)'],'Reopen within 24 hours':['24 घंटे में केस फिर खोलें'],
'A human reviewer requested missing-item details.':['मानव समीक्षक ने गायब आइटम की जानकारी मांगी है।','Human reviewer ne missing item details maangi hain.'],
'Missing item details for reviewer':['समीक्षक के लिए गायब आइटम की जानकारी'],'Seal status':['सील की स्थिति']
});
Object.assign(copy,{
'Please capture the damaged packaging using the in-app camera.':['ऐप के कैमरे से खराब पैकेजिंग की फ़ोटो लें।','App ke camera se damaged packaging ki photo lein.'],
'Capture packaging damage':['खराब पैकेजिंग की फ़ोटो लें','Packaging damage ki photo lein'],
'Open the camera and frame the food and damaged packaging. Gallery uploads are not available.':['कैमरा खोलें और खाना व खराब पैकेजिंग दिखाएं। गैलरी से अपलोड उपलब्ध नहीं है।','Camera kholkar food aur damaged packaging dikhayein. Gallery upload available nahi hai.'],
'Captured packaging photo':['कैमरे से ली गई पैकेजिंग फ़ोटो'],
'Captured locally. This is not proof of image authenticity.':['फ़ोटो स्थानीय रूप से ली गई है। यह असली होने का प्रमाण नहीं है।','Photo local capture hui hai, authenticity ka proof nahi hai.'],
'I agree to send this staged food photo to the AI provider for severity assessment. No personal information.':['मैं इस डेमो फ़ोटो को नुकसान की जांच के लिए AI प्रदाता को भेजने की सहमति देता हूँ। निजी जानकारी नहीं भेजें।'],
'Use photo':['फ़ोटो इस्तेमाल करें'],'Retake photo':['दोबारा फ़ोटो लें'],'Capture photo':['फ़ोटो लें'],'Opening camera…':['कैमरा खुल रहा है…'],'Open camera':['कैमरा खोलें'],
'Camera is unavailable or permission was denied. You can still submit your concern.':['कैमरा उपलब्ध नहीं है या अनुमति नहीं मिली। फिर भी शिकायत भेज सकते हैं।'],
"Can't take photo? Skip to review":['फ़ोटो नहीं ले सकते? समीक्षा के लिए आगे बढ़ें','Photo nahi le sakte? Review ke liye aage badhein.'],
'Run synthetic camera scenario (demo)':['काल्पनिक कैमरा उदाहरण चलाएं (डेमो)'],
'I have shared a camera photo.':['मैंने कैमरे की फ़ोटो साझा की है।','Maine camera photo share ki hai.'],
'Synthetic camera scenario selected.':['काल्पनिक कैमरा उदाहरण चुना।'],
'Select the damage severity, affected quantity and seal status. No bill is needed.':['नुकसान का स्तर, प्रभावित मात्रा और सील की स्थिति चुनें। बिल ज़रूरी नहीं है।','Damage level, affected quantity aur seal status select karein. Bill zaroori nahi hai.'],
'Damage severity':['नुकसान का स्तर'],'Minor outer bag tear or leak':['बाहरी बैग थोड़ा फटा या लीक हुआ','Outer bag thoda phata ya leak hua'],'Partially spilled':['कुछ खाना गिर गया','Kuch khana spill hua'],'Heavily spilled or crushed':['बहुत खाना गिरा या कुचल गया','Zyada khana spill hua ya crush hua'],'Affected quantity':['प्रभावित मात्रा'],'Confirm damage details':['नुकसान की जानकारी पक्की करें'],
'Checking the photo and damage details.':['फ़ोटो और नुकसान की जानकारी जांच रहे हैं।','Photo aur damage details check kar rahe hain.'],
'The packaging demo rules confirm a simulated affected-item refund.':['डेमो पैकेजिंग नियम प्रभावित आइटम के काल्पनिक रिफंड की पुष्टि करते हैं।','Demo rules affected item ke simulated refund ko confirm karte hain.'],
'Eligible for a simulated 30% affected-item refund.':['प्रभावित आइटम पर 30% काल्पनिक रिफंड के पात्र हैं।','Affected item par 30% demo refund eligible hai.'],
'Eligible for a simulated 50% affected-item refund.':['प्रभावित आइटम पर 50% काल्पनिक रिफंड के पात्र हैं।','Affected item par 50% demo refund eligible hai.'],
'Eligible for a simulated full affected-item refund.':['प्रभावित आइटम पर पूरा काल्पनिक रिफंड मिलेगा।','Affected item par full demo refund milega.'],
'No photo was available. A person will review your complaint.':['फ़ोटो उपलब्ध नहीं है। एक व्यक्ति शिकायत की समीक्षा करेगा।','Photo available nahi hai. Human reviewer complaint check karega.'],
'Seal status needs human review.':['सील की स्थिति की मानव समीक्षा ज़रूरी है।'],
'An experimental screen-recapture signal was flagged. A person will assess the evidence.':['स्क्रीन से दोबारा फ़ोटो लेने का संभावित संकेत मिला। एक व्यक्ति प्रमाण की समीक्षा करेगा।','Possible screen recapture signal mila. Human reviewer evidence check karega.'],
'The camera signal is unclear. A person will review your complaint.':['कैमरा संकेत अस्पष्ट है। मानव समीक्षा होगी।'],
'The visual assessment could not confirm the selected damage level. A person will review it.':['फ़ोटो की जांच चुने गए नुकसान की पुष्टि नहीं कर सकी। एक व्यक्ति समीक्षा करेगा।','Photo se damage level confirm nahi hua. Human reviewer check karega.'],
'A person will check the affected items and evidence.':['एक व्यक्ति प्रभावित आइटम और प्रमाण की जांच करेगा।'],
'A human reviewer requested packaging details.':['मानव समीक्षक ने पैकेजिंग की जानकारी मांगी है।','Human reviewer ne packaging details maangi hain.']
});
Object.assign(copy,{
'Did you receive a non-veg item in a veg order?':['क्या शाकाहारी ऑर्डर में मांसाहारी खाना मिला?','Kya veg order mein non-veg item mila?'],
'Dietary safety check':['खाद्य सुरक्षा की जांच','Dietary safety check'],
'Yes, received non-veg in a veg order.':['हाँ, शाकाहारी ऑर्डर में मांसाहारी खाना मिला।','Haan, veg order mein non-veg mila.'],
'No, this is a different item.':['नहीं, यह दूसरा आइटम है।','Nahi, doosra item mila hai.'],
'Please capture the open dish with its lid sticker or KOT slip if available.':['खुले खाने के साथ ढक्कन का स्टिकर या KOT पर्ची हो तो उसकी फ़ोटो लें।','Open dish aur lid sticker ya KOT slip ho to uske saath photo lein.'],
'Capture the received dish and label':['मिले हुए खाने और लेबल की फ़ोटो लें','Received dish aur label ki photo lein'],
'Open the container and frame the dish with any lid sticker or KOT slip. Cover personal details. Gallery uploads are not available.':['डिब्बा खोलें और खाना व लेबल या KOT पर्ची दिखाएं। निजी जानकारी ढक दें। गैलरी से अपलोड उपलब्ध नहीं है।','Container kholkar food aur lid sticker ya KOT slip dikhayein. Personal details cover karein. Gallery upload nahi hai.'],
'Captured dish and label photo':['खाने और लेबल की ली गई फ़ोटो','Captured dish aur label photo'],
'I agree to send this staged food photo to the AI provider for label and menu comparison. No personal information.':['मैं इस डेमो फ़ोटो को लेबल और मेनू की तुलना के लिए AI प्रदाता को भेजने की सहमति देता हूँ। निजी जानकारी नहीं भेजें।','Main demo food photo AI provider ko label aur menu comparison ke liye bhejne ki consent deta hoon. Personal details nahi.'],
'Checking the label and comparing the dish with the demo menu.':['लेबल की जांच और डेमो मेनू से खाने की तुलना कर रहे हैं।','Label check aur dish ko demo menu se compare kar rahe hain.'],
'The demo trust policy allows a goodwill refund. The dish mismatch is not verified.':['डेमो विश्वास नीति के तहत सद्भावना रिफंड मिलेगा। गलत खाने की पुष्टि नहीं हुई है।','Demo trust policy goodwill refund allow karti hai. Dish mismatch verify nahi hua.'],
'The demo label or menu comparison supports a simulated refund.':['डेमो लेबल या मेनू तुलना काल्पनिक रिफंड का समर्थन करती है।','Demo label ya menu comparison simulated refund support karta hai.'],
'Dietary mix-up reported. Priority specialist review requested. Proposed full affected-item refund for specialist review.':['खाने में शाकाहारी-मांसाहारी गड़बड़ी की सूचना मिली। प्राथमिकता विशेषज्ञ समीक्षा का अनुरोध किया गया। प्रभावित आइटम का पूरा रिफंड प्रस्तावित है।','Veg/non-veg mix-up report hua. Priority specialist review aur affected item ka full refund propose kiya gaya hai.'],
'P0 dietary priority · No AI verification':['P0 खाद्य सुरक्षा प्राथमिकता · AI जांच नहीं','P0 dietary priority · AI check nahi'],
'Proposed specialist-reviewed full affected-item refund':['विशेषज्ञ समीक्षा के लिए प्रभावित आइटम का पूरा प्रस्तावित रिफंड','Specialist review ke liye affected item ka full proposed refund'],
'No refund has been issued yet.':['अभी रिफंड जारी नहीं हुआ है।','Abhi refund issue nahi hua.'],
'The camera signal is unclear or flagged. A person will review your complaint.':['कैमरा संकेत अस्पष्ट है या जांच की ज़रूरत है। मानव समीक्षा होगी।','Camera signal unclear ya flagged hai. Human reviewer check karega.'],
'OCR or menu vision is unavailable. A person will review your case.':['OCR या मेनू की फ़ोटो जांच उपलब्ध नहीं है। मानव समीक्षा होगी।','OCR ya menu vision unavailable hai. Human reviewer check karega.'],
'The label and dish signals need human review. No automatic rejection.':['लेबल और खाने की जानकारी की मानव समीक्षा होगी। अपने आप शिकायत खारिज नहीं होगी।','Label aur dish signals human review chahte hain. Auto rejection nahi hoga.'],
'The available signals could not establish the dish mismatch. A person will review it.':['उपलब्ध संकेत गलत खाने की पुष्टि नहीं कर सके। एक व्यक्ति समीक्षा करेगा।','Available signals mismatch confirm nahi kar sake. Human reviewer check karega.'],
'The demo label or menu comparison supports a mismatch. Eligible for a simulated affected-item refund.':['डेमो लेबल या मेनू तुलना गलत आइटम का संकेत देती है। प्रभावित आइटम के काल्पनिक रिफंड के पात्र हैं।','Demo label ya menu mismatch support karta hai. Affected item ka simulated refund eligible hai.'],
'The dishes look similar. A simulated goodwill refund is allowed under the trust and value policy, not proof of a mismatch.':['खाने एक जैसे दिखते हैं। विश्वास और मूल्य नीति के तहत काल्पनिक सद्भावना रिफंड मिलेगा; यह गलत खाने का प्रमाण नहीं है।','Dishes similar dikh rahi hain. Trust aur value policy ke under simulated goodwill refund milta hai, ye mismatch ka proof nahi hai.'],
'A human reviewer requested wrong-item evidence.':['मानव समीक्षक ने गलत आइटम का प्रमाण मांगा है।','Human reviewer ne wrong-item evidence maanga hai.'],
'Wrong item details for reviewer':['समीक्षक के लिए गलत आइटम की जानकारी','Reviewer ke liye wrong-item details']
});
Object.assign(copy,{
'What happened to your food?':['आपके खाने में क्या समस्या हुई?','Aapke khane mein kya hua?'],
'I am sorry about your food safety concern.':['खाद्य सुरक्षा की समस्या के लिए माफ़ कीजिए।','Food safety concern ke liye sorry.'],
'Food is stale or smells bad':['खाना बासी है या बदबू आ रही है','Khana basi hai ya badbu aa rahi hai'],
'Something fell into the food':['खाने में कोई बाहरी चीज़ मिली','Khane mein kuch bahar ki cheez mili'],
'Food has fungus or mold':['खाने में फफूंद लगी है','Khane mein fungus laga hai'],
'Non-veg received in a veg order':['वेज ऑर्डर में नॉन-वेज मिला','Veg order mein non-veg mila'],
'Other safety concern':['अन्य खाद्य सुरक्षा समस्या','Koi aur safety concern'],
'Tell us what happened':['बताएं क्या हुआ','Batayein kya hua'],
'Health reaction, allergy or food poisoning':['स्वास्थ्य संबंधी प्रतिक्रिया, एलर्जी या फूड पॉइज़निंग','Health reaction, allergy ya food poisoning'],
'Broken tamper-evident seal':['पैकेट की सुरक्षा सील टूटी थी','Packaging ki safety seal tooti thi'],
'Describe the concern':['अपनी समस्या बताएं','Apni problem batayein'],
'Submit concern':['समस्या भेजें','Concern submit karein'],
'Optional safety photo':['सुरक्षा समस्या की वैकल्पिक फ़ोटो','Optional safety photo'],
'If safe to do so, frame the food or packaging. A photo is optional.':['यदि सुरक्षित हो तो खाने या पैकेजिंग की फ़ोटो लें। फ़ोटो ज़रूरी नहीं है।','Agar safe ho to food ya packaging ki photo lein. Photo optional hai.'],
'Captured safety photo':['सुरक्षा समस्या की फ़ोटो'],
'Skip & connect now':['फ़ोटो छोड़कर आगे बढ़ें','Photo skip karke aage badhein'],
'You may share a photo if it is safe and available. You can skip without losing access to review.':['अगर सुरक्षित और उपलब्ध हो तो फ़ोटो साझा करें। बिना फ़ोटो के भी समीक्षा मिलेगी।','Photo safe aur available ho to share karein. Skip karne par bhi review milega.'],
'Critical safety concern reported. Priority specialist review requested. No photo or AI check required.':['गंभीर सुरक्षा समस्या दर्ज हुई। प्राथमिकता विशेषज्ञ समीक्षा का अनुरोध किया गया। फ़ोटो या AI जांच ज़रूरी नहीं है।','Critical safety concern report hua. Priority specialist review requested; photo ya AI check zaroori nahi.'],
'Broken seal reported. Priority review and transit audit flag proposed.':['टूटी सील की सूचना दर्ज हुई। प्राथमिकता समीक्षा और परिवहन जांच का प्रस्ताव है।','Broken seal report hui. Priority review aur transit audit flag proposed hai.'],
'Priority safety review requested by the customer.':['ग्राहक ने प्राथमिकता सुरक्षा समीक्षा मांगी है।'],
'A person will review the safety concern. No automatic rejection.':['एक व्यक्ति सुरक्षा शिकायत की समीक्षा करेगा। अपने आप शिकायत खारिज नहीं होगी।','Human reviewer safety concern check karega. Auto rejection nahi.'],
'A person will review the order and any previous refund. The safety report stays open.':['ऑर्डर और पिछले रिफंड की मानव समीक्षा होगी। सुरक्षा शिकायत खुली रहेगी।'],
'A person will review this claim using confirmed case records.':['पुष्ट केस रिकॉर्ड के आधार पर मानव समीक्षा होगी।'],
'A person will review this photo and safety concern.':['एक व्यक्ति फ़ोटो और सुरक्षा समस्या की समीक्षा करेगा।'],
'The demo safety policy allows a full affected-item refund. This does not verify a hygiene violation.':['डेमो सुरक्षा नीति प्रभावित आइटम के पूरे रिफंड की अनुमति देती है। यह स्वच्छता उल्लंघन का प्रमाण नहीं है।','Demo safety policy full affected-item refund allow karti hai. Ye hygiene violation ka proof nahi hai.'],
'Your safety concern is queued for priority human review.':['आपकी सुरक्षा शिकायत प्राथमिकता मानव समीक्षा कतार में है।','Safety concern priority human review mein hai.'],
'We are prioritizing your safety concern. A specialist review is requested (demo).':['हम आपकी सुरक्षा शिकायत को प्राथमिकता दे रहे हैं। विशेषज्ञ समीक्षा का अनुरोध है (डेमो)।','Safety concern ko priority di gayi hai. Specialist review requested (demo).'],
'Your safety concern will be reviewed by a person. You do not need to repeat the details.':['एक व्यक्ति आपकी शिकायत की समीक्षा करेगा। जानकारी दोहराने की जरूरत नहीं है।','Human reviewer concern check karega. Details repeat nahi karni padengi.'],
'P0 · Priority specialist review':['P0 · प्राथमिकता विशेषज्ञ समीक्षा'],'P1 · Priority safety review':['P1 · प्राथमिकता सुरक्षा समीक्षा'],
'Under 30 seconds (demo target)':['30 सेकंड से कम (डेमो लक्ष्य)'],'5–10 min (demo target)':['5–10 मिनट (डेमो लक्ष्य)'],
'Priority specialist connection requested':['प्राथमिकता विशेषज्ञ से संपर्क का अनुरोध'],
'Specialist accepted (demo)':['विशेषज्ञ ने स्वीकार किया (डेमो)'],'Request callback (demo)':['कॉल का अनुरोध (डेमो)'],
'Callback preference saved':['कॉल की प्राथमिकता सहेजी गई'],'Callback preference saved in this demo. No real call will be made.':['कॉल का अनुरोध डेमो में सहेजा गया है। वास्तविक कॉल नहीं होगी।'],
'A specialist accepted this simulated handoff. No real support team is connected.':['विशेषज्ञ ने काल्पनिक केस स्वीकार किया। वास्तविक सहायता टीम से संपर्क नहीं हुआ।'],
'Add details for the reviewer':['समीक्षक के लिए जानकारी जोड़ें'],'Send details':['जानकारी भेजें'],'Add optional photo':['वैकल्पिक फ़ोटो जोड़ें'],'Hide camera':['कैमरा छिपाएं'],
'Standard human review':['सामान्य मानव समीक्षा'],'Standard review · Wait unavailable':['सामान्य समीक्षा · प्रतीक्षा समय उपलब्ध नहीं'],
'Your case has been moved to standard human review with your original details. You do not need to restart.':['आपका मामला मूल जानकारी के साथ सामान्य मानव समीक्षा में भेजा गया है। फिर से शुरू करने की जरूरत नहीं है।'],
'A person will review your safety case. No further automated decision.':['आपके सुरक्षा केस की मानव समीक्षा होगी। आगे कोई स्वचालित निर्णय नहीं होगा।'],
'Refund is for the selected affected quantity.':['रिफंड चुनी हुई प्रभावित मात्रा के लिए है।'],
'Allow AI to summarize this staged concern only. Do not include personal or medical records.':['केवल इस काल्पनिक शिकायत के AI सारांश की अनुमति दें। निजी या चिकित्सा जानकारी शामिल न करें।']
});

// Cake/Bakery dynamic entry copy; the same router and policy engines are reused.
Object.assign(copy,{
 'Cake crushed, broken, melted, or smudged':['केक दब गया, टूट गया, पिघल गया या सजावट खराब है','Cake crush, toot, melt ya smudge ho gaya.'],
 'Cake spoiled, sour, stale, or moldy':['केक खराब, खट्टा, बासी है या फफूंद लगी है','Cake kharab, khatta, basi ya fungus laga hai.'],
 'Eggless ordered, egg received / health reaction':['एगलेस केक मंगाया, अंडे वाला मिला / स्वास्थ्य संबंधी प्रतिक्रिया','Eggless mangaya, egg wala mila / health reaction.'],
 'Missing candles, knife, message card, or add-on':['मोमबत्तियां, चाकू, संदेश कार्ड या ऐड-ऑन गायब हैं','Candles, knife, message card ya add-on missing hai.'],
 'Eggless Chocolate Cake':['एगलेस चॉकलेट केक'],
 'Eggless Red Velvet Cake':['एगलेस रेड वेलवेट केक'],
 'Eggless Vanilla Cake':['एगलेस वनीला केक'],
 'Eggless Chocolate Truffle Cake':['एगलेस चॉकलेट ट्रफल केक'],
 'Cake price':['केक का मूल्य'],
 'Paid add-ons':['भुगतान किए गए ऐड-ऑन'],
 'Birthday candles':['जन्मदिन की मोमबत्तियां'],
 'Cake knife':['केक काटने का चाकू'],
 'Message card':['संदेश कार्ड'],
 'Celebration topper':['केक सजावट टॉपर'],
 'Choose the missing paid add-ons':['गायब भुगतान किए गए ऐड-ऑन चुनें','Missing paid add-ons select karein.'],
 'Only add-ons listed in this simulated paid order can be selected. No photo or bill is needed.':['केवल डेमो ऑर्डर में भुगतान किए गए ऐड-ऑन चुनें। फ़ोटो या बिल की जरूरत नहीं है।','Sirf demo paid order ke add-ons select karein. Photo ya bill zaroori nahi hai.'],
 'Selected add-on value':['चुने हुए ऐड-ऑन का मूल्य'],
 'Select seal status':['सील की स्थिति चुनें'],
 'Confirm missing add-ons':['गायब ऐड-ऑन की पुष्टि करें'],
 "I'm sorry your cake add-ons were missing.":['माफ़ कीजिए, आपके केक के ऐड-ऑन गायब थे।','Sorry, aapke cake ke add-ons missing the.'],
 'Choose the missing paid add-ons. No photo or bill is needed.':['गायब भुगतान किए गए ऐड-ऑन चुनें। फ़ोटो या बिल की जरूरत नहीं है।','Missing paid add-ons select karein. Photo ya bill zaroori nahi hai.'],
 "I'm sorry your celebration cake was damaged.":['माफ़ कीजिए, आपका जश्न का केक खराब हो गया।','Sorry, aapka celebration cake damage ho gaya.'],
 'Please capture the cake and its box using the in-app camera. You can skip to human review.':['ऐप के कैमरे से केक और बॉक्स की फ़ोटो लें। सीधे मानव समीक्षा पर भी जा सकते हैं।','In-app camera se cake aur box ki photo lein. Seedha human review par bhi ja sakte hain.'],
 'Minor frosting or edge smudge':['क्रीम या किनारों पर हल्की खराबी','Minor frosting ya edges smudge.'],
 'Significant frosting damage or partial melt':['क्रीम को अधिक नुकसान या कुछ हिस्सा पिघला','Frosting zyada damage ya partially melt.'],
 'Crushed, melted, or unusable for celebration':['केक दब गया, पिघल गया या जश्न के लिए उपयोग योग्य नहीं','Cake crush, melt ya celebration ke liye unusable.'],
 'Your selected paid add-ons qualify for a simulated refund. The cake price is not included.':['चुने हुए भुगतान किए गए ऐड-ऑन डेमो रिफंड के पात्र हैं। केक का मूल्य शामिल नहीं है।','Selected paid add-ons demo refund ke eligible hain. Cake ka price include nahi hai.'],
 'Only the selected paid add-ons are included.':['केवल चुने गए भुगतान किए गए ऐड-ऑन शामिल हैं।','Sirf selected paid add-ons include hain.'],
 'The selected cake add-ons are outside the low-value automatic route. A person will check the order record.':['चुने हुए ऐड-ऑन कम मूल्य वाली स्वचालित प्रक्रिया के बाहर हैं। एक व्यक्ति ऑर्डर रिकॉर्ड की जांच करेगा।','Selected cake add-ons low-value auto route ke bahar hain. Human reviewer order record check karega.'],
});

Object.assign(copy,{
 'Choose a demo customer':['डेमो ग्राहक चुनें'],
 'Six synthetic profiles · same order scenarios':['छह काल्पनिक प्रोफ़ाइल · समान ऑर्डर परिदृश्य'],
 'Pre-test account history; orders below are staged scenarios.':['परीक्षण से पहले का खाता इतिहास; नीचे के ऑर्डर काल्पनिक परिदृश्य हैं।'],
 'Loyal customer':['नियमित वफ़ादार ग्राहक'],
 'Regular customer':['नियमित ग्राहक'],
 'Mixed claim history':['मिश्रित शिकायत इतिहास'],
 'Higher review risk':['अधिक समीक्षा की ज़रूरत'],
 'Refund cap reached':['रिफंड सीमा पूरी'],
 'New customer':['नया ग्राहक'],
 'Customer history':['ग्राहक का इतिहास'],
 'My cases':['मेरी शिकायतें'],
 'I can help only with this simulated food order and support case. Please use the options below or talk to a person.':['मैं सिर्फ इस डेमो फूड ऑर्डर और शिकायत में मदद कर सकता हूँ। नीचे विकल्प चुनें या किसी व्यक्ति से बात करें।','Main sirf is demo food order aur complaint mein help kar sakta hoon. Neeche options use karein ya kisi person se baat karein.'],
 'Please do not share personal details in this demo. Use synthetic order information only.':['इस डेमो में निजी जानकारी साझा न करें। केवल नमूना ऑर्डर की जानकारी दें।','Demo mein personal details share na karein. Sirf sample order information dein.'],
 'Refunds are simulated. The rules check order details, eligibility and previous refunds. The decision card shows the amount and reason when available.':['रिफंड केवल डेमो है। नियम ऑर्डर, पात्रता और पुराने रिफंड की जांच करते हैं। उपलब्ध राशि और कारण निर्णय में दिखेंगे।','Refund simulated hai. Rules order, eligibility aur purane refunds check karte hain. Amount aur reason decision mein dikhenge.'],
 'Use the evidence options shown in this case. Photos are optional or required by the simulated concern flow; AI photo analysis is advisory only.':['इस केस में दिखाए गए सबूत के विकल्प इस्तेमाल करें। फ़ोटो की ज़रूरत डेमो प्रक्रिया पर निर्भर है; AI फ़ोटो जांच सिर्फ सलाह है।','Is case ke evidence options use karein. Photo ki zarurat demo flow par depend hai; AI photo analysis sirf advisory hai.'],
 'A person can review the context already shared. Any wait estimate is a demo assumption, not a guaranteed service time.':['व्यक्ति पहले से साझा जानकारी की समीक्षा कर सकता है। प्रतीक्षा का समय डेमो अनुमान है, गारंटी नहीं।','Reviewer pehle se shared context dekh sakta hai. Wait time demo assumption hai, guarantee nahi.'],
 'If a decision is not approved, use Appeal this decision. A person will review the case.':['निर्णय मंजूर नहीं हुआ तो अपील करें। एक व्यक्ति केस की समीक्षा करेगा।','Decision approve nahi hua to Appeal this decision use karein. Person case review karega.'],
 'Use synthetic order details and staged photos only. Unusual messages may be checked by AI; a photo is sent only with your consent.':['केवल नमूना ऑर्डर और डेमो फ़ोटो उपयोग करें। अलग प्रश्न AI देख सकता है; फ़ोटो सिर्फ आपकी सहमति से भेजी जाती है।','Sirf sample order aur staged photo use karein. Unusual message AI check kar sakta hai; photo consent ke baad hi bheji jayegi.'],
 'Synthetic details only. Unusual messages may be sent to AI; never share personal data.':['केवल डेमो जानकारी दें। अलग तरह के संदेश AI को भेजे जा सकते हैं; निजी जानकारी न दें।'],
 'AI on demand · Rules decide':['ज़रूरत पर AI · निर्णय नियमों से'],
 'AI advisory received · Rules decide':['AI की सलाह मिली · निर्णय नियमों से'],

 'Support · Trust & Resolution':['सहायता · भरोसा और समाधान'],
 'You can type now. Send after the reply.':['अभी लिख सकते हैं। जवाब आने के बाद भेजें।'],
 'Send message':['संदेश भेजें'],
 'Show sample attachment':['नमूना अटैचमेंट दिखाएं'],
 'Close':['बंद करें'],
 'High trust':['उच्च भरोसा'],'Medium trust':['मध्यम भरोसा'],'Low trust':['कम भरोसा'],
 'Demo trust score':['डेमो भरोसा स्कोर'],
 'Lifetime orders':['कुल ऑर्डर'],'Recent orders':['हाल के ऑर्डर'],'Recent refunds':['हाल के रिफंड'],
 'This month · automatic refunds':['इस महीने · स्वचालित रिफंड'],
 'Missing-item auto-refund limit reached':['गायब आइटम की स्वचालित रिफंड सीमा पूरी'],
 'Cold-start default score; no negative history assumed.':['नए ग्राहक का प्रारंभिक स्कोर; नकारात्मक इतिहास नहीं माना गया।'],
 'Synthetic concentrated claim history. A risk signal, not proof of fraud.':['काल्पनिक बार-बार दावों का इतिहास। यह जोखिम संकेत है, धोखाधड़ी का प्रमाण नहीं।'],
 'Seeded history: Paneer Tikka already refunded; other two small refunds complete the monthly allowance.':['डेमो इतिहास: पनीर टिक्का का रिफंड पहले हो चुका है; दो छोटे रिफंड से मासिक सीमा पूरी हुई।'],
 'Refund and support history':['रिफंड और सहायता का इतिहास'],
 'Automatic refund':['स्वचालित रिफंड'],'Reviewer refund':['समीक्षक द्वारा रिफंड'],
 'Open case':['केस खोलें'],'No new cases or refunds in this demo session.':['इस डेमो सत्र में कोई नया केस या रिफंड नहीं।'],
 'Synthetic testing only. Trust informs review; it does not determine guilt or block urgent safety care.':['केवल काल्पनिक परीक्षण। भरोसा समीक्षा में मदद करता है, दोष तय नहीं करता और तत्काल सुरक्षा सहायता को रोकता नहीं।'],
 'Order history':['ऑर्डर इतिहास'],'Resolved':['हल हुआ'],'Human review':['मानव समीक्षा'],'Refund offered':['रिफंड की पेशकश'],'In progress':['जारी'],
 'Of ordered quantity':['कुल ऑर्डर की मात्रा'],'Decrease quantity':['मात्रा घटाएं'],'Increase quantity':['मात्रा बढ़ाएं'],
 'AI connection':['AI कनेक्शन'],'Verified live AI':['सत्यापित लाइव AI'],'Not connected':['कनेक्ट नहीं है'],'Demo mode':['डेमो मोड'],
 'AI assists with language, text triage and consented camera analysis. Rules decide refunds.':['AI भाषा, संदेश और सहमति वाले कैमरा विश्लेषण में मदद करता है। रिफंड का फैसला नियम करते हैं।'],
 'Live AI endpoint is not configured. All sample workflows remain available.':['लाइव AI का एंडपॉइंट कॉन्फ़िगर नहीं है। सभी नमूना वर्कफ़्लो उपलब्ध हैं।'],
 'Testing AI connection…':['AI कनेक्शन की जांच…'],'Test connection & enable AI':['कनेक्शन जांचें और AI चालू करें'],
 'Live Gemini connection verified.':['लाइव Gemini कनेक्शन सत्यापित है।'],
 'Connection test failed. Check the endpoint, access code and server secrets.':['कनेक्शन जांच विफल। एंडपॉइंट, एक्सेस कोड और सर्वर सीक्रेट जांचें।'],
});

Object.assign(copy,{
 'Grilled Veg Sandwich':['ग्रिल्ड वेज सैंडविच'],
 'Veg Momos':['वेज मोमोज़'],
});

Object.assign(copy,{
 'View or switch profile':['प्रोफ़ाइल देखें या बदलें'],
 'Customer profile':['ग्राहक प्रोफ़ाइल'],
 'View history or switch profile.':['इतिहास देखें या प्रोफ़ाइल बदलें।'],
 'Close profile':['प्रोफ़ाइल बंद करें'],
 'Switch profile':['प्रोफ़ाइल बदलें'],
 'Choose profile':['प्रोफ़ाइल चुनें'],
 'Trust score':['भरोसा स्कोर'],
 'Got it':['समझ गया'],
 'A review signal, not proof of fraud. Safety access is unaffected.':['समीक्षा का संकेत है, धोखाधड़ी का प्रमाण नहीं। सुरक्षा सहायता पर असर नहीं पड़ता।'],
 'Paneer Tikka already refunded; two other refunds complete the monthly allowance.':['पनीर टिक्का का रिफंड पहले हो चुका है; दो और रिफंड से मासिक सीमा पूरी हुई।'],
 'Concentrated claim history. This is a risk signal, not proof of fraud.':['बार-बार दावों का इतिहास। यह जोखिम संकेत है, धोखाधड़ी का प्रमाण नहीं।'],
 'No new cases or refunds in this session.':['इस सत्र में कोई नया केस या रिफंड नहीं।'],
 'Simulated account history; available orders are staged scenarios.':['काल्पनिक खाता इतिहास; उपलब्ध ऑर्डर परीक्षण परिदृश्य हैं।'],
});

Object.assign(copy,{
 'Recorded sample':['दर्ज नमूना','Recorded sample'],
 'Use recorded sample':['दर्ज नमूना इस्तेमाल करें','Recorded sample use karein'],
 'Uses a fixed test signal, not live photo verification.':['यह निश्चित परीक्षण संकेत है, लाइव फ़ोटो सत्यापन नहीं।','Ye fixed test signal hai, live photo verification nahi.'],
 'Live AI is not connected. A real camera photo will be saved for human review; the recorded sample can test automation.':['लाइव AI कनेक्ट नहीं है। असली कैमरा फ़ोटो मानव समीक्षा के लिए रखी जाएगी; दर्ज नमूने से स्वचालित प्रक्रिया जांचें।','Live AI connected nahi hai. Real photo human review ke liye save hogi; recorded sample se automation test karein.'],
 'Continue without photo':['बिना फ़ोटो आगे बढ़ें','Photo ke bina continue karein'],
 'Recorded screen-recapture flag → human review':['दर्ज स्क्रीन-रीकैप्चर संकेत → मानव समीक्षा'],
 'Recorded unclear damage → human review':['दर्ज अस्पष्ट नुकसान → मानव समीक्षा'],
 'Recorded look-alike dishes (low confidence)':['दर्ज एक जैसे व्यंजन (कम भरोसा)'],
 'Recorded label / dish mismatch':['दर्ज लेबल / व्यंजन का मेल नहीं'],
 'Choose the damage you actually want to report. A mismatch requires review.':['वास्तविक शिकायत का नुकसान चुनें। अंतर होने पर समीक्षा होगी।','Jo damage report karna hai wahi choose karein. Mismatch par review hoga.'],
 'Routing reason':['रूटिंग का कारण'],
 'Choose the safety concern below, or describe what happened.':['नीचे सुरक्षा संबंधी समस्या चुनें या बताएं क्या हुआ।'],
 'Share an optional photo or continue without one.':['वैकल्पिक फ़ोटो साझा करें या बिना फ़ोटो आगे बढ़ें।'],
 'Select the missing item and quantity below. No photo or bill is needed.':['नीचे गायब आइटम और मात्रा चुनें। फ़ोटो या बिल ज़रूरी नहीं है।'],
 'Select the seal status below.':['नीचे सील की स्थिति चुनें।'],
 'Please wait while we check the simulated kitchen record.':['काल्पनिक किचन रिकॉर्ड की जांच होने तक प्रतीक्षा करें।'],
 'Use the recorded sample, open your camera, or skip to review.':['दर्ज नमूना चुनें, कैमरा खोलें या समीक्षा पर जाएं।'],
 'Choose the damage severity, quantity and seal status below.':['नीचे नुकसान का स्तर, मात्रा और सील की स्थिति चुनें।'],
 'Please wait while we check the damage details.':['नुकसान की जानकारी की जांच होने तक प्रतीक्षा करें।'],
 'Select the dietary safety answer below.':['नीचे शाकाहारी/मांसाहारी सुरक्षा सवाल का जवाब चुनें।'],
 'Please wait while we check the label and dish.':['लेबल और व्यंजन की जांच होने तक प्रतीक्षा करें।'],
 'Use the options below to continue.':['आगे बढ़ने के लिए नीचे दिए विकल्प चुनें।'],
 "We couldn't confirm the details after two clarification rounds. A person will review your case.":['दो बार स्पष्ट करने के बाद भी जानकारी की पुष्टि नहीं हुई। एक व्यक्ति आपका मामला देखेगा।'],
 'The browser could not record this simulated refund. A person would check the payment record; no refund has been issued.':['ब्राउज़र इस काल्पनिक रिफंड को दर्ज नहीं कर सका। भुगतान रिकॉर्ड की मानव समीक्षा होगी; कोई रिफंड जारी नहीं हुआ।'],
});
Object.assign(copy,{
 'Selected missing-item value':['चुने गए गायब आइटम का मूल्य','Selected missing item ki value'],
});

Object.assign(copy,{
  "AI may process messages. No personal data.": [
    "AI संदेश जांच सकता है। निजी जानकारी न दें।",
    "AI messages check kar sakta hai. Personal data na dein."
  ],
  "Review requested. Estimated wait:": [
    "समीक्षा का अनुरोध किया गया है। अनुमानित प्रतीक्षा:",
    "Review request ho gayi hai. Estimated wait:"
  ],
  "10–15 min (demo target)": [
    "10–15 मिनट (डेमो लक्ष्य)",
    "10–15 min (demo target)"
  ],
  "About 20 min (demo assumption)": [
    "लगभग 20 मिनट (डेमो अनुमान)",
    "Lagbhag 20 min (demo assumption)"
  ],
  "Under 30 seconds (demo target)": [
    "30 सेकंड से कम (डेमो लक्ष्य)",
    "30 seconds se kam (demo target)"
  ],
  "5–10 min (demo target)": [
    "5–10 मिनट (डेमो लक्ष्य)",
    "5–10 min (demo target)"
  ],
  "Priority queue · Wait unavailable": [
    "प्राथमिकता कतार · प्रतीक्षा समय उपलब्ध नहीं",
    "Priority queue · wait time available nahi"
  ],
  "Standard review · Wait unavailable": [
    "सामान्य समीक्षा · प्रतीक्षा समय उपलब्ध नहीं",
    "Standard review · wait time available nahi"
  ],
  "No real support request has been sent.": [
    "कोई वास्तविक सहायता अनुरोध नहीं भेजा गया है।",
    "Koi real support request nahi bheji gayi hai."
  ],
  "A reviewer has not been requested yet. Typical wait if requested:": [
    "अभी समीक्षक का अनुरोध नहीं हुआ है। अनुरोध करने पर सामान्य प्रतीक्षा समय:",
    "Abhi reviewer request nahi hui hai. Request karne par aam taur par wait:"
  ],
  "Choose Talk to a person to request one.": [
    "अनुरोध करने के लिए व्यक्ति से बात करने का विकल्प चुनें।",
    "Request karne ke liye Talk to a person select karein."
  ],
  "A reviewer has not been requested yet. Choose Talk to a person to request one.": [
    "अभी किसी समीक्षक का अनुरोध नहीं किया गया है। व्यक्ति से बात करने का विकल्प चुनें।",
    "Abhi reviewer request nahi hui hai. Talk to a person select karein."
  ],
  "Your simulated case is resolved.": [
    "आपका डेमो केस हल हो गया है।",
    "Aapka simulated case resolve ho gaya hai."
  ],
  "A simulated refund is offered. Please confirm whether your problem was solved.": [
    "डेमो रिफंड की पेशकश की गई है। बताएं क्या समस्या हल हुई।",
    "Simulated refund offer hua hai. Batayein kya problem solve hui."
  ],
  "Refund not approved. You can appeal this decision.": [
    "रिफंड मंजूर नहीं हुआ। आप अपील कर सकते हैं।",
    "Refund approve nahi hua. Aap appeal kar sakte hain."
  ],
  "Your case is still being assessed.": [
    "आपके केस की अभी जांच हो रही है।",
    "Aapke case ki checking chal rahi hai."
  ],
  "Refund ETA 2–3 days (demo assumption)": [
    "रिफंड का अनुमान 2–3 दिन (डेमो अनुमान)",
    "Refund ETA 2–3 din (demo assumption)"
  ],
  "No real refund is transferred in this demo.": [
    "इस डेमो में वास्तविक रिफंड नहीं भेजा जाता।",
    "Is demo mein real refund transfer nahi hota."
  ],
  "No refund has been approved. You can appeal.": [
    "कोई रिफंड स्वीकृत नहीं है। आप अपील कर सकते हैं।",
    "Refund approve nahi hua. Aap appeal kar sakte hain."
  ],
  "Refunds are simulated. No refund has been approved yet; there is no refund ETA.": [
    "रिफंड डेमो है। अभी रिफंड मंजूर नहीं हुआ है, इसलिए समय का अनुमान उपलब्ध नहीं है।",
    "Refunds simulated hain. Abhi refund approve nahi hua, isliye ETA available nahi hai."
  ],
  "Simulated refund": [
    "डेमो रिफंड",
    "Simulated refund"
  ],
  "No refund amount has been approved yet. The reviewer or rules will decide from the case evidence.": [
    "अभी रिफंड राशि मंजूर नहीं हुई है। केस के प्रमाण से नियम या समीक्षक निर्णय लेंगे।",
    "Abhi refund amount approve nahi hua. Rules ya reviewer evidence ke hisaab se decide karenge."
  ],
  "There is no decision yet.": [
    "अभी कोई निर्णय नहीं हुआ है।",
    "Abhi koi decision nahi hua."
  ],
  "Your current evidence is already attached to the review. You can add details in this chat.": [
    "आपके मौजूदा प्रमाण समीक्षा के साथ हैं। इस चैट में और जानकारी दे सकते हैं।",
    "Aapka current evidence review ke saath hai. Yahin aur details add kar sakte hain."
  ],
  "A decision has been recorded. You can appeal or request a person if you disagree.": [
    "निर्णय दर्ज है। असहमत होने पर अपील या मानव समीक्षा का अनुरोध कर सकते हैं।",
    "Decision record ho gaya hai. Disagree ho to appeal ya person request karein."
  ],
  "Safety concerns can reach a specialist without a photo. Optional evidence can help the reviewer.": [
    "सुरक्षा शिकायत बिना फोटो भी विशेषज्ञ तक पहुंच सकती है। वैकल्पिक प्रमाण मदद कर सकते हैं।",
    "Safety concern bina photo bhi specialist tak ja sakta hai. Optional evidence reviewer ki help karega."
  ],
  "Missing-item claims use the selected quantity and seal status. No photo or paper bill is required.": [
    "गायब आइटम की शिकायत में चुनी संख्या और सील की स्थिति का उपयोग होता है। फोटो या पेपर बिल जरूरी नहीं है।",
    "Missing item ke liye quantity aur seal status chahiye. Photo ya paper bill zaroori nahi hai."
  ],
  "A photo helps compare the received dish and order label. If you cannot provide it, a person can review the case.": [
    "फोटो से मिले खाने और ऑर्डर लेबल की तुलना में मदद मिलती है। फोटो न हो तो व्यक्ति समीक्षा कर सकता है।",
    "Photo received dish aur label compare karne mein help karta hai. Photo nahi ho to person review kar sakta hai."
  ],
  "A photo helps assess visible damage. If it is unavailable or unclear, a person can review your details.": [
    "फोटो से दिखाई देने वाली क्षति की जांच में मदद मिलती है। फोटो न हो या अस्पष्ट हो तो व्यक्ति विवरण देख सकता है।",
    "Photo visible damage check karne mein help karta hai. Photo unavailable ya unclear ho to person review karega."
  ],
  "Use the evidence options shown in this case.": [
    "केस में दिख रहे प्रमाण के विकल्प उपयोग करें।",
    "Case mein dikh rahe evidence options use karein."
  ],
  "The reviewer requested more evidence. Use the options shown above.": [
    "समीक्षक ने अधिक प्रमाण मांगे हैं। ऊपर के विकल्प इस्तेमाल करें।",
    "Reviewer ne aur evidence manga hai. Upar ke options use karein."
  ],
  "Your case is queued. You can select Notify me or add a message while you wait.": [
    "आपका केस कतार में है। इंतजार के दौरान Notify me चुनें या संदेश जोड़ें।",
    "Case queue mein hai. Wait karte hue Notify me select karein ya message add karein."
  ],
  "Please confirm whether your problem was solved.": [
    "बताएं क्या आपकी समस्या हल हुई।",
    "Confirm karein kya problem solve hui."
  ],
  "You can appeal this decision for human review.": [
    "मानव समीक्षा के लिए इस निर्णय पर अपील कर सकते हैं।",
    "Human review ke liye is decision par appeal kar sakte hain."
  ],
  "Yes. Add your details here and they will be saved for the reviewer.": [
    "हां। यहां जानकारी जोड़ें, वह समीक्षक के लिए सहेजी जाएगी।",
    "Haan. Yahin details add karein, reviewer ke liye save ho jayengi."
  ],
  "Yes. You can add details in this chat; choose Talk to a person if you need a reviewer.": [
    "हां। इसी चैट में जानकारी जोड़ें; समीक्षक चाहिए तो व्यक्ति से बात करने का विकल्प चुनें।",
    "Haan. Isi chat mein details add karein; reviewer chahiye to Talk to a person select karein."
  ],
  "Your case is already with a reviewer in this demo.": [
    "आपका केस इस डेमो में पहले से समीक्षा कतार में है।",
    "Aapka case is demo mein pehle se review queue mein hai."
  ],
  "An appeal is available after a denied decision.": [
    "अस्वीकृत निर्णय के बाद अपील उपलब्ध है।",
    "Denied decision ke baad appeal available hai."
  ],
  "I cannot confirm that from this demo case. You can ask about its status, evidence, refund or speak to a reviewer.": [
    "इस डेमो केस से यह पुष्टि नहीं कर सकता। स्थिति, प्रमाण, रिफंड पूछें या समीक्षक से बात करें।",
    "Is demo case se ye confirm nahi kar sakta. Status, evidence, refund ke baare mein poochein ya reviewer se baat karein."
  ]
});
