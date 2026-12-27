const WeddingContent = require("../models/WeddingContent");

const DEFAULT_WEDDING_DATA = {
    key: "main",
    bride: "संगीता",
    groom: "रजनीश",
    year: 2027,
    tilakDate: "2027-02-11T12:00:00+05:30",
    tilakVenue: {
        hindi: "ग्राम/पोस्ट झलवार, तहसील रामपुर नैकिन, जिला सीधी (मध्य प्रदेश)",
        english: "Gram Post Jhalwar, Tehsil Rampur Naikin, District Sidhi, Madhya Pradesh, India",
        mapUrl: "https://www.google.com/maps/@24.4106311,81.5670261,129m/data=!3m1!1e3!5m1!1e4?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
    },
    weddingDate: "2027-02-16T00:00:00+05:30",
    venue: {
        hindi: "ग्राम/पोस्ट रीठी, तहसील गुढ़, जिला रीवा (मध्य प्रदेश)",
        english: "Rithi, Tehsil Gudh, Rewa, Madhya Pradesh, India",
    },
    subtitleHi: "दो दिल, एक खूबसूरत सफर",
    subtitleEn: "Two Hearts, One Beautiful Journey",
    messageHi: "हमारे इस शुभ अवसर पर सपरिवार पधारकर हमें अनुग्रहित करें।",
    messageEn: "We warmly invite you and your family to celebrate our special day.",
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
};

async function getOrSeedWeddingContent() {
    let content = await WeddingContent.findOne({ key: "main" });
    if (!content) {
        content = await WeddingContent.create(DEFAULT_WEDDING_DATA);
    } else if (
        !content.tilakVenue?.hindi ||
        !content.tilakVenue?.mapUrl ||
        content.tilakVenue.hindi === DEFAULT_WEDDING_DATA.venue.hindi
    ) {
        content.tilakVenue = DEFAULT_WEDDING_DATA.tilakVenue;
        await content.save();
    }
    return content;
}

module.exports = { DEFAULT_WEDDING_DATA, getOrSeedWeddingContent };
