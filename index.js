const express = require('express');
const axios = require('axios');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = 3000;


// Middleware
app.use(express.json());
app.use(express.static('public'));

// Murf API configuration (replace with your actual API key)
const MURF_API_KEY = process.env.MURF_API_KEY; // Get from https://murf.ai/
const MURF_API_BASE = 'https://api.murf.ai/v1';

// Voice mapping for different languages
const VOICE_MAPPING = {
    'en': 'en-US-alina',     // English - Alina (Female)
    'hi': 'en-UK-hazel',     // Hindi support via Hazel (English voice for now)
    'te': 'en-US-alina'      // Telugu support via Alina (English voice for now)
};

// Multilingual mental health response generator
function generateResponse(userInput, language = 'en') {
    const input = userInput.toLowerCase();
    
    const responses = {
        'en': {
            // Work & Career
            work: "Work challenges are real. Tell me, what's happening at your workplace? Are you facing any specific difficulties?",
            project: "Projects can be exciting and stressful. What's going on with your current project?",
            boss: "Relationships with authority figures can be complex. What's the situation with your boss?",
            
            // Family & Relationships
            family: "Family matters are important. What's happening with your family right now?",
            parent: "Parent-child relationships can be complicated. What's on your mind about your parents?",
            partner: "Relationships require care and attention. How are things with your partner?",
            friend: "Friendships are valuable. What's going on with your friends?",
            love: "Love and relationships bring both joy and challenges. How are you feeling about your love life?",
            marriage: "Marriage is a significant journey. What concerns or joys do you have?",
            
            // Health & Wellness
            health: "Your health matters. What health concerns are you dealing with?",
            sleep: "Sleep is crucial for wellbeing. Are you having trouble sleeping?",
            tired: "Fatigue can be overwhelming. Are you getting enough rest?",
            sick: "Being unwell is stressful. I hope you feel better soon. What's bothering you?",
            
            // Studies & Education
            exam: "Exams bring pressure. How are you preparing? What subjects worry you?",
            study: "Education is an investment in yourself. What challenges are you facing?",
            college: "College life has many ups and downs. What's happening in your academic journey?",
            
            // Money & Finance
            money: "Financial stress is real. What's your concern about money?",
            job: "Job search or employment concerns are taxing. What's your situation?",
            poor: "Financial difficulties are tough. What support do you need?",
            
            // Future & Goals
            future: "Thinking about the future can create anxiety or excitement. What's on your mind?",
            goal: "Goals give us direction. What are you working towards?",
            decision: "Big decisions are hard. What choice are you facing?",
            change: "Change brings uncertainty. What's changing in your life?",
            
            // Success & Failure
            success: "Celebrating success is important. Tell me about your achievement!",
            fail: "Failures are stepping stones to success. What happened?",
            mistake: "Making mistakes is human. What are you concerned about?",
            
            // Emotions - Enhanced
            sad: "I hear that you're feeling sad, and that's completely valid. Can you tell me more about what's been weighing on your heart lately? I'm here to listen.",
            anxious: "Anxiety can feel overwhelming. Take a moment to breathe with me. What thoughts are troubling you? Sharing them can help lighten the load.",
            happy: "I'm so glad you're feeling positive! That's wonderful. What brought that smile to your face today?",
            stressed: "Stress has a way of piling up. You're doing your best. What parts of your day feel most challenging right now?",
            lonely: "Feeling lonely is tough. You're not as alone as you might feel. What would help you feel more connected today?",
            angry: "Anger is a powerful emotion, and it's okay to feel it. What sparked these feelings?",
            scared: "Fear is natural, but you're brave for reaching out. What are you afraid of right now?",
            
            // General
            default: "Thank you for sharing. I can hear there's something important on your mind. How are you feeling?"
        },
        'hi': {
            // Work & Career
            work: "काम की चुनौतियाँ वास्तविक हैं। आपके कार्यस्थल पर क्या हो रहा है?",
            project: "प्रोजेक्ट रोमांचक और तनावपूर्ण दोनों हो सकते हैं। आपके प्रोजेक्ट के साथ क्या चल रहा है?",
            boss: "अपने बॉस के साथ संबंध जटिल हो सकते हैं। आप किस स्थिति का सामना कर रहे हैं?",
            
            // Family & Relationships
            family: "परिवार महत्वपूर्ण है। आपके परिवार के साथ अभी क्या हो रहा है?",
            parent: "माता-पिता के साथ संबंध जटिल हो सकते हैं। आपके माता-पिता के बारे में क्या है?",
            partner: "रिश्ते देखभाल की आवश्यकता है। आपके साथी के साथ कैसा चल रहा है?",
            friend: "दोस्ती मूल्यवान हैं। आपके दोस्तों के साथ क्या चल रहा है?",
            love: "प्यार और रिश्ते खुशी और चुनौतियाँ दोनों लाते हैं। आप अपने प्यार के बारे में कैसा महसूस कर रहे हैं?",
            marriage: "विवाह एक महत्वपूर्ण यात्रा है। आपके क्या चिंताएं या खुशियाँ हैं?",
            
            // Health & Wellness
            health: "आपका स्वास्थ्य मायने रखता है। आप क्या स्वास्थ्य समस्या का सामना कर रहे हैं?",
            sleep: "नींद कल्याण के लिए जरूरी है। क्या आप सोने में परेशानी हो रही है?",
            tired: "थकान सब कुछ को प्रभावित करती है। क्या आप पर्याप्त आराम ले रहे हैं?",
            sick: "बीमार होना तनावपूर्ण है। मुझे उम्मीद है आप जल्द ठीक हो जाएंगे।",
            
            // Studies & Education
            exam: "परीक्षाएं दबाव लाती हैं। आप कैसे तैयारी कर रहे हैं?",
            study: "शिक्षा आपके भविष्य में निवेश है। आप किन चुनौतियों का सामना कर रहे हैं?",
            college: "कॉलेज जीवन में उतार-चढ़ाव हैं। आपकी शैक्षणिक यात्रा कैसी है?",
            
            // Money & Finance
            money: "आर्थिक तनाव वास्तविक है। पैसे के बारे में आपकी चिंता क्या है?",
            job: "नौकरी की खोज तनावपूर्ण है। आपकी स्थिति क्या है?",
            poor: "आर्थिक कठिनाइयाँ कठिन हैं। आपको क्या सहायता चाहिए?",
            
            // Future & Goals
            future: "भविष्य के बारे में सोचना चिंता या उत्साह पैदा कर सकता है। आपके मन में क्या है?",
            goal: "लक्ष्य हमें दिशा देते हैं। आप किसकी ओर काम कर रहे हैं?",
            decision: "बड़े निर्णय कठिन हैं। आप किस चुनाव का सामना कर रहे हैं?",
            change: "परिवर्तन अनिश्चितता लाता है। आपके जीवन में क्या बदल रहा है?",
            
            // Success & Failure
            success: "सफलता का जश्न मनाना महत्वपूर्ण है। अपनी सफलता के बारे में बताएं!",
            fail: "असफलताएं सफलता की सीढ़ियाँ हैं। क्या हुआ?",
            mistake: "गलती करना मानवीय है। आप किस बारे में चिंतित हैं?",
            
            // Emotions
            sad: "मुझे पता है कि आप उदास हैं, और यह पूरी तरह से सही है। क्या आप मुझे बता सकते हैं कि आपके दिल को क्या दबा रहा है? मैं यहाँ हूँ।",
            anxious: "चिंता बहुत भारी हो सकती है। मेरे साथ गहरी सांस लें। आपके दिमाग में क्या है? उन्हें साझा करने से बोझ हल्का होता है।",
            happy: "मुझे खुशी है कि आप सकारात्मक हैं! क्या आपको आज क्या हँसाया?",
            stressed: "तनाव जमा होता है। आप अपना सर्वश्रेष्ठ कर रहे हैं। आपके दिन का कौन सा हिस्सा सबसे कठिन है?",
            lonely: "अकेलेपन की भावना कठिन है। आप अकेले नहीं हैं। आज आप क्या चाहते हैं?",
            angry: "गुस्सा एक शक्तिशाली भावना है। आपको क्या गुस्सा दिलाया?",
            scared: "डर होना स्वाभाविक है, पर आप बहादुर हो। आप किससे डर रहे हैं?",
            
            // General
            default: "आपके साथ बातचीत करके खुशी है। आप कैसा महसूस कर रहे हैं?"
        },
        'te': {
            // Work & Career
            work: "ఉద్యోగ సవాళ్లు వాస్తవం. నీ ఉద్యోగ స్థలంలో ఏమి జరుగుతోంది?",
            project: "ప్రాజెక్టులు ఉత్తేజకరంగా మరియు ఒత్తిడిగా ఉండవచ్చు. నీ ప్రాజెక్ట్‌లో ఏమి చెప్పాలి?",
            boss: "నీ బాస్‌తో సంబంధాలు సంక్లిష్టం కావచ్చు. నీ స్థితి ఏమిటి?",
            
            // Family & Relationships
            family: "కుటుంబం ముఖ్యమైనది. నీ కుటుంబంలో ఏమి జరుగుతోంది?",
            parent: "తల్లిదండ్రుల సంబంధాలు సంక్లిష్టం కావచ్చు. నీ తల్లిదండ్రుల గురించి ఏమిటి?",
            partner: "సంబంధాలకు సంరక్షణ అవసరం. నీ భాగస్వామితో ఎలా ఉందీ?",
            friend: "స్నేహితులు విలువైనవారు. నీ స్నేహితులతో ఏమి జరుగుతోంది?",
            love: "ప్రేమ మరియు సంబంధాలు ఆనందం మరియు సవాళ్లను తీసుకు రావాయి. నీ ప్రేమ జీవన గురించి నీవు ఎలా అనిపిస్తున్నావు?",
            marriage: "వివాహం ఒక ఎత్తైన ప్రయాణం. నీకు ఏ కవలలు లేదా ఆనందాలు ఉన్నాయి?",
            
            // Health & Wellness
            health: "నీ ఆరోగ్యం ముఖ్యమైనది. నీవు ఏ ఆరోగ్య సమస్యలను ఎదుర్కొంటున్నావు?",
            sleep: "నిద్ర సుఖానికి అవసరమైనది. నీవు నిద్రలో ఇబ్బందులు ఎదుర్కొంటున్నావా?",
            tired: "అలసట సమస్తకు ఆందోళన తెస్తుంది. నీవు పర్యాప్త విశ్రాం తీసుకుంటున్నావా?",
            sick: "అనారోగ్యం ఒత్తిడిగా ఉంటుంది. నిన్ను త్వరగా కోలుకోవాలని నేను ఆశిస్తున్నాను.",
            
            // Studies & Education
            exam: "పరీక్షలు ఒత్తిడిని తీసుకు రావాయి. నీవు ఎలా సిద్ధమవుతున్నావు?",
            study: "విద్యత నీ భవిష్యత్‌కు పెట్టుబడి. నీవు ఏ సవాళ్లను ఎదుర్కొంటున్నావు?",
            college: "కాలేజీ జీవనంలో అనేక ఉన్నతమైన-నిమ్నమైన ఉన్నాయి. నీ విద్య ప్రయాణం ఎలా ఉందీ?",
            
            // Money & Finance
            money: "ఆర్థిక ఒత్తిడి వాస్తవం. డబ్బు గురించి నీ ఆందోళన ఏమిటి?",
            job: "ఉద్యోగ శోధన చేసేటప్పుడు ఒత్తిడిగా ఉంటుంది. నీ పరిస్థితి ఏమిటి?",
            poor: "ఆర్థిక కష్టాలు కఠినమైనవి. నీకు ఏ సహాయం కావాలి?",
            
            // Future & Goals
            future: "భవిష్యత్‌ గురించి చిందన చేయడం ఆందోళన లేదా ఉత్సాహాన్ని సృష్టించవచ్చు. నీ మనస్సులో ఏమిటి?",
            goal: "లక్ష్యాలు మాకు దిశ ఇస్తాయి. నీవు ఏ సందర్భానికి సిద్ధమవుతున్నావు?",
            decision: "పెద్ద నిర్ణయాలు కఠినమైనవి. నీవు ఏ ఎంపిక ఎదుర్కొంటున్నావు?",
            change: "మార్పు అనిశ్చితిని తీసుకు రావచ్చు. నీ జీవనంలో ఏమి మారుతోంది?",
            
            // Success & Failure
            success: "విజయాన్ని జరుపుకోవడం ముఖ్యమైనది. నీ విజయం గురించి చెప్పుకో!",
            fail: "విఫలతలు విజయానికి మెట్టలు. ఏమి జరిగింది?",
            mistake: "తప్పులు చేయడం మానవీయం. నీవు ఎందుకు ఆందోళన పడుతున్నావు?",
            
            // Emotions
            sad: "నీ దుఃఖం నను అర్థమైనది, సరైనది. నీ హృదయానికి ఏ బరువు ఉందో చెప్పగలవా? నేను ఇక్కడ ఉన్నాను.",
            anxious: "ఆందోళన లోతైనది కావచ్చు. నాతో లోతైన శ్వాస తీసుకో. నీ మనస్సులో ఏమి ఉంది? పంచుకోవడం ద్వారా బరువు తగ్గుతుంది.",
            happy: "నీ సానికూల భావానికి నేను ఆనందితుడిని! ఈ రోజు నీకు ఏమి చిరునవ్వ కలిగించింది?",
            stressed: "ఒత్తిడి సేకరమైనది. నీ ఉత్తమ ప్రయత్నాలు చేస్తున్నావు. నీ రోజులో ఏ భాగం కష్టమైనది?",
            lonely: "ఏకాంతత కష్టమైనది. నీ ఏకాంతత నిజమైనది కాదు. ఈ రోజు నీకు ఏమి కావాలి?",
            angry: "కోపం శక్తిశాలీ భావన. నీకు కోపం ఏమి కలిగించింది?",
            scared: "భయం సహజం, కానీ నీ ధైర్యం గుర్తించటం కీలకం. నీకు భయం ఏమి?",
            
            // General
            default: "నీ సంభాషణకు ధన్యవాదాలు. నీ భావానికి ఆందోళన ఉంది. నీ భావన ఎంటి?"
        }
    };
    
    const lowerInput = input;
    const langResponses = responses[language] || responses['en'];
    
    // Topic-based detection
    const topicKeywords = {
        work: ['work', 'job', 'office', 'workplace', 'काम', 'ऑफिस', 'ఉద్యోగ', 'కార్యాలయం'],
        project: ['project', 'task', 'deadline', 'प्रोजेक्ट', 'प्रकल्प', 'ప్రాజెక్ట్', 'కార్యక్రమం'],
        boss: ['boss', 'manager', 'supervisor', 'बॉस', 'प्रबंधक', 'బాస్', 'నిర్వాహకుడు'],
        family: ['family', 'home', 'house', 'परिवार', 'घर', 'కుటుంబం', 'ఇల్ల'],
        parent: ['parent', 'mom', 'dad', 'mother', 'father', 'माता', 'पिता', 'తల్లి', 'తండ్రి'],
        partner: ['partner', 'boyfriend', 'girlfriend', 'husband', 'wife', 'spouse', 'साथी', 'पति', 'పత్నీ'],
        friend: ['friend', 'friends', 'friendship', 'दोस्त', 'मित्र', 'స్నేహితుడు'],
        love: ['love', 'relationship', 'romantic', 'dating', 'प्यार', 'रिश्ता', 'ప్రేమ'],
        marriage: ['marriage', 'married', 'wedding', 'शादी', 'विवाह', 'వివాహం'],
        health: ['health', 'sick', 'illness', 'disease', 'स्वास्थ्य', 'बीमार', 'ఆరోగ్యం'],
        sleep: ['sleep', 'insomnia', 'sleeping', 'नींद', 'निद्रा', 'నిద్ర'],
        exam: ['exam', 'test', 'exams', 'studying', 'परीक्षा', 'పరీక్ష'],
        study: ['study', 'college', 'university', 'school', 'education', 'स्कूल', 'कॉलेज', 'స్కూల్'],
        money: ['money', 'finance', 'financial', 'loan', 'debt', 'poor', 'पैसा', 'कर्ज', 'డబ్బు'],
        job: ['job', 'employment', 'unemployed', 'नौकरी', 'ఉద్యోగం'],
        future: ['future', 'tomorrow', 'later', 'ahead', 'भविष्य', 'आगे', 'భవిష్యత్'],
        goal: ['goal', 'goals', 'objective', 'dream', 'लक्ष्य', 'सपना', 'లక్ష్యం'],
        decision: ['decision', 'choose', 'choice', 'decide', 'फैसला', 'चुनना', 'ఎంపిక'],
        change: ['change', 'moving', 'new', 'different', 'changed', 'बदलाव', 'नया', 'మార్పు'],
        success: ['success', 'win', 'winning', 'achieved', 'सफल', 'जीत', 'సఫలం'],
        fail: ['fail', 'failed', 'failure', 'unsuccessful', 'असफल', 'हार', 'విఫలం'],
        mistake: ['mistake', 'error', 'wrong', 'problem', 'गलती', 'समस्या', 'తప్పు']
    };
    
    // Emotion-based detection
    const emotionKeywords = {
        sad: ['sad', 'depressed', 'down', 'unhappy', 'miserable', 'उदास', 'दुःख', 'దుఃఖ'],
        anxious: ['anxious', 'worried', 'nervous', 'panic', 'chaotic', 'चिंता', 'घबराहट', 'ఆందోళన'],
        happy: ['happy', 'good', 'great', 'wonderful', 'excellent', 'खुश', 'अच्छा', 'ఆనందం'],
        stressed: ['stressed', 'overwhelmed', 'pressure', 'burden', 'तनाव', 'दबाव', 'ఒత్తిడి'],
        lonely: ['lonely', 'alone', 'isolated', 'solitary', 'अकेला', 'अकेलापन', 'ఏకాంతత'],
        angry: ['angry', 'frustrated', 'mad', 'furious', 'irritated', 'गुस्सा', 'क्रोध', 'కోపం'],
        scared: ['scared', 'afraid', 'fear', 'terrified', 'frightened', 'डर', 'भय', 'భయం'],
        tired: ['tired', 'exhausted', 'fatigued', 'drained', 'थका', 'क्लांत', 'అలసటగా']
    };
    
    // Check for topics first (more specific)
    for (const [topic, keywords] of Object.entries(topicKeywords)) {
        for (const keyword of keywords) {
            if (lowerInput.includes(keyword.toLowerCase())) {
                return langResponses[topic] || langResponses.default;
            }
        }
    }
    
    // Check for emotions if no topic matched
    for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
        for (const keyword of keywords) {
            if (lowerInput.includes(keyword.toLowerCase())) {
                return langResponses[emotion] || langResponses.default;
            }
        }
    }
    
    // Default response
    return langResponses.default;
}

// Endpoint to generate TTS
app.post('/generate-voice', async (req, res) => {
    try {
        const { text, voice = 'en-US-alina' } = req.body;

        const response = await axios.post(`${MURF_API_BASE}/speech/generate`, {
            text: text,
            voiceId: voice,
            rate: 1.0,
            pitch: 1.0,
            emotion: 'neutral'
        }, {
            headers: {
                'api-key': MURF_API_KEY,
                'Content-Type': 'application/json'
            }
        });

        res.json({ audioUrl: response.data.audioFile });
    } catch (error) {
        console.error('Murf API error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Failed to generate voice', details: error.response?.data });
    }
});

// Endpoint to get response with language support
app.post('/get-response', (req, res) => {
    const { message, language = 'en' } = req.body;
    const response = generateResponse(message, language);
    res.json({ response, language });
});

// Endpoint to get available languages
app.get('/languages', (req, res) => {
    res.json({
        languages: [
            { code: 'en', name: 'English', voice: 'en-US-alina' },
            { code: 'hi', name: 'हिंदी (Hindi)', voice: 'en-UK-hazel' },
            { code: 'te', name: 'తెలుగు (Telugu)', voice: 'en-US-alina' }
        ]
    });
});

app.listen(PORT, () => {
    console.log(`Voice Mental Health Assistant running on http://localhost:${PORT}`);
});