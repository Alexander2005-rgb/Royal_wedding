

export const weddingData = {
    bride: "संगीता",
    groom: "रजनीश",

    year: 2027,

    // Provisional main wedding date.
    weddingDate: "2027-02-16T00:00:00+05:30",

    tilakDate: "2027-02-11T12:00:00+05:30",

    tilakVenue: {
        hindi: "ग्राम/पोस्ट झलवार, तहसील रामपुर नैकिन, जिला सीधी (मध्य प्रदेश)",
        english: "Gram Post Jhalwar, Tehsil Rampur Naikin, District Sidhi, Madhya Pradesh, India",
        mapUrl: "https://www.google.com/maps/@24.4106311,81.5670261,129m/data=!3m1!1e3!5m1!1e4?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
    },

    venue: {
        hindi: "ग्राम/पोस्ट रीठी, तहसील गुढ़, जिला रीवा (मध्य प्रदेश)",
        english: "Rithi, Tehsil Gudh, Rewa, Madhya Pradesh, India",
    },

    events: [
        {
            id: 1,
            date: "2027-02-11",
            name: "तिलक",
            english: "Tilak Ceremony",
            description: "शुभ तिलक समारोह में आपका हार्दिक स्वागत है।",
            englishDescription: "Join us for the auspicious Tilak ceremony.",
            icon: "💍",
        },
        {
            id: 2,
            date: "2027-02-12",
            name: "माटीमगर",
            english: "Matimangar",
            description: "परंपराओं और खुशियों से भरा मंगल अवसर।",
            englishDescription: "A beautiful celebration of family traditions.",
            icon: "🌸",
        },
        {
            id: 3,
            date: "2027-02-13",
            name: "मंडपच्छादन / मड़वा",
            english: "Mandap Ceremony",
            description: "विवाह की शुभ तैयारियों का पावन अवसर।",
            englishDescription: "A traditional ceremony before the wedding.",
            icon: "🪷",
        },
        {
            id: 4,
            date: "2027-02-14",
            name: "मातृका पूजन, हल्दी / मेहंदी",
            english: "Haldi & Mehendi",
            description: "रंग, संगीत और खुशियों का उत्सव।",
            englishDescription: "A colourful celebration filled with joy.",
            icon: "🌼",
        },
        {
            id: 5,
            date: "2027-02-15",
            name: "बारात",
            english: "Baraat",
            description: "बैंड-बाजे और खुशियों के साथ बारात का स्वागत।",
            englishDescription: "Celebrate the arrival of the wedding procession.",
            icon: "🐎",
        },
        {
            id: 6,
            date: "2027-02-16",
            name: "विवाह समारोह",
            english: "Wedding Ceremony",
            description: "दो दिलों के मिलन का शुभ अवसर।",
            englishDescription: "The beautiful beginning of a lifetime together.",
            icon: "❤️",
        },
    ],

    families: {
        bride: [
            "स्व. बुद्धसेन पटेल – श्रीमति फुल्ली देवी पटेल",
            "श्री संतोष प्रसाद पटेल – श्रीमति प्रभाषकली पटेल",
        ],
        groom: [
            "श्री छोटेलाल पटेल – श्रीमति दुर्घटिया पटेल",
            "श्री शेषमणि पटेल – श्रीमति रामकली पटेल",
        ],
    },
};


export const translations = {
    hi: {
        blessing: "॥ श्री गणेशाय नमः ॥",
        invitation: "सप्रेम आमंत्रण",
        welcome: "शुभ विवाह",
        together: "दो दिल, एक खूबसूरत सफर",
        invite: "हमारे इस शुभ अवसर पर सपरिवार पधारकर हमें अनुग्रहित करें।",
        enter: "निमंत्रण देखें",
        events: "शुभ विवाह कार्यक्रम",
        location: "विवाह स्थल",
        gallery: "यादों की झलक",
    },

    en: {
        blessing: "|| Shree Ganeshaya Namah ||",
        invitation: "You are Cordially Invited",
        welcome: "Wedding Celebration",
        together: "Two Hearts, One Beautiful Journey",
        invite: "We warmly invite you and your family to celebrate our special day.",
        enter: "Explore Invitation",
        events: "Wedding Celebrations",
        location: "Wedding Venue",
        gallery: "Beautiful Memories",
    },
};
