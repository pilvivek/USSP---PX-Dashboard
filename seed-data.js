/* Pre-seeded Q1 2026 NPS data from the attached CSV.
   This runs once on first load if no Q1 data exists in localStorage. */

const Q1_2026_SEED = [
  { date:"3/6/2026 16:55", organization:"Safari Star", npsGroup:"Passive", score:7, finished:true,
    improvements:{"Onboarding process":3,"Payment collection":7,"Order status management":4,"Communication with Amazon":8,"Service offering management":1,"Training & resources":5,"Communication with sellers":6,"Service pricing management":2},
    onboardingChallenge:"Form completion (SPN listing form, Qualtrics onboarding form)", onboardingDetail:"The SPN Listing Form, VAT section, and EPR section use different country-specific models, so it takes more time to understand and complete the form.",
    offerFlex:"It would be even better if we could have improved control over managing service offerings, allowing us to directly update individual service descriptions within the system for a more streamlined experience.",
    priceFlex:"Option to independently adjust pricing for individual services and bundled offers directly in the backend system, with clear visibility of how changes impact overall pricing.",
    orderChallenge:"Generally, our order maintenance is handled directly by customer service. It would be much more convenient if we could set up sub-accounts for customer service staff, allowing them to easily update orders.",
    sellerCommChallenge:"Most sellers are Chinese, so allowing them to provide their WeChat ID would make it much easier and faster to reach them.",
    amazonCommIssue:"Multiple messages from different teams on Amazon Seller Services Store",
    trainingWanted:"PDF guides/documentation/SOP,Live webinars", likes:"", additionalFeedback:"The Compliance Services Store should take more proactive steps to educate sellers, encouraging them to access the store via the backend Report section." },
  { date:"3/8/2026 9:22", organization:"eLing", npsGroup:"Passive", score:7, finished:true,
    improvements:{"Onboarding process":5,"Payment collection":6,"Order status management":1,"Communication with Amazon":7,"Service offering management":3,"Training & resources":8,"Communication with sellers":4,"Service pricing management":2},
    onboardingChallenge:"Document submission and verification (business registration, licenses, financial documents, address proof)", onboardingDetail:"Prepare documents and pricing list",
    offerFlex:"availability of more attributes like if deregistration included or how many recycling weight included",
    priceFlex:"service provider could edit and update price themselves",
    orderChallenge:"too many manuel works needed", sellerCommChallenge:"Listing Pricing cannot reflect the real price for individual customers",
    amazonCommIssue:"Other (please specify)", trainingWanted:"Video tutorials", likes:"", additionalFeedback:"no" },
  { date:"3/8/2026 19:39", organization:"Sea & Mew Cross-Border Service Group", npsGroup:"Promoter", score:10, finished:true,
    improvements:{"Onboarding process":0,"Payment collection":0,"Order status management":0,"Communication with Amazon":0,"Service offering management":0,"Training & resources":0,"Communication with sellers":0,"Service pricing management":0},
    onboardingChallenge:"", onboardingDetail:"", offerFlex:"", priceFlex:"", orderChallenge:"", sellerCommChallenge:"", amazonCommIssue:"", trainingWanted:"",
    likes:"I can efficiently manage and process multiple orders in one place,I receive a consistent and steady flow of orders,I find partner managers to be responsive and helpful,The onboarding process was quick and easy,Communication with sellers is straightforward and efficient",
    additionalFeedback:"Nothing else." },
  { date:"3/6/2026 7:05", organization:"1stopVAT", npsGroup:"Promoter", score:9, finished:true,
    improvements:{"Onboarding process":0,"Payment collection":0,"Order status management":0,"Communication with Amazon":0,"Service offering management":0,"Training & resources":0,"Communication with sellers":0,"Service pricing management":0},
    onboardingChallenge:"", onboardingDetail:"", offerFlex:"", priceFlex:"", orderChallenge:"", sellerCommChallenge:"", amazonCommIssue:"", trainingWanted:"",
    likes:"I find partner managers to be responsive and helpful", additionalFeedback:"Still under the process" },
  { date:"3/9/2026 1:04", organization:"BellaCocool GmbH", npsGroup:"Passive", score:8, finished:true,
    improvements:{"Onboarding process":5,"Payment collection":6,"Order status management":3,"Communication with Amazon":7,"Service offering management":2,"Training & resources":8,"Communication with sellers":4,"Service pricing management":1},
    onboardingChallenge:"Document submission and verification", onboardingDetail:"Each team member has to go through identity verification when added to Compliance Services Store.",
    offerFlex:"We would like to be able to adjust our service offers freely.", priceFlex:"We would like to be able to adjust our service prices freely.",
    orderChallenge:"Lack of API connections hinders automatic update of order statuses based on sellers' milestones in provider portal.",
    sellerCommChallenge:"Lack of API connections hinders automated welcome emails containing login credentials to sellers.",
    amazonCommIssue:"Other (please specify)", trainingWanted:"PDF guides/documentation/SOP", likes:"", additionalFeedback:"We hope there will be restrictions on a single seller creating multiple identical orders through Compliance Services Store." },
  { date:"3/9/2026 6:23", organization:"Expandly", npsGroup:"Passive", score:8, finished:true,
    improvements:{"Onboarding process":3,"Payment collection":2,"Order status management":4,"Communication with Amazon":7,"Service offering management":5,"Training & resources":8,"Communication with sellers":1,"Service pricing management":6},
    onboardingChallenge:"Clarity of the onboarding process and communication", onboardingDetail:"No real issues, however having visibility of other service provider pages would be advantageous.",
    offerFlex:"Ability to amend these in real time.", priceFlex:"Ability to amend these in real time.",
    orderChallenge:"The fact that we need to update one account per service.",
    sellerCommChallenge:"Telephone number often dont work, some support from Amazon following up would help.",
    amazonCommIssue:"Delayed responses", trainingWanted:"Live webinars,Interactive online courses", likes:"", additionalFeedback:"N/A" },
  { date:"3/10/2026 3:13", organization:"Wincomply Service UK Limited", npsGroup:"Promoter", score:10, finished:true,
    improvements:{"Onboarding process":0,"Payment collection":0,"Order status management":0,"Communication with Amazon":0,"Service offering management":0,"Training & resources":0,"Communication with sellers":0,"Service pricing management":0},
    onboardingChallenge:"", onboardingDetail:"", offerFlex:"", priceFlex:"", orderChallenge:"", sellerCommChallenge:"", amazonCommIssue:"", trainingWanted:"",
    likes:"I can efficiently manage and process multiple orders in one place,I receive a consistent and steady flow of orders,I find partner managers to be responsive and helpful,The onboarding process was quick and easy,Communication with sellers is straightforward and efficient",
    additionalFeedback:"The Compliance Services Store provides a helpful centralized channel to connect with sellers and manage compliance service requests efficiently." },
  { date:"3/9/2026 2:38", organization:"Amber Global Finance (shenzhen) Co.ltd", npsGroup:"Passive", score:7, finished:true,
    improvements:{"Onboarding process":4,"Payment collection":7,"Order status management":6,"Communication with Amazon":8,"Service offering management":2,"Training & resources":5,"Communication with sellers":3,"Service pricing management":1},
    onboardingChallenge:"Form completion (SPN listing form, Qualtrics onboarding form)", onboardingDetail:"Price listing is too complicated",
    offerFlex:"We can upload the service offer by ourselves", priceFlex:"We can have a seller central account to adjust the prices by ourselves.",
    orderChallenge:"There are no major challenges. It's just that sometimes we forget to change the status.",
    sellerCommChallenge:"We often don't receive any responses when leaving messages for sellers on the platform.",
    amazonCommIssue:"Other (please specify)", trainingWanted:"Video tutorials,PDF guides/documentation/SOP", likes:"",
    additionalFeedback:"In the compliance service provider marketplace, we hope to have an account similar to seller central account." },
  { date:"3/12/2026 19:56", organization:"VATAi", npsGroup:"Detractor", score:6, finished:true,
    improvements:{"Onboarding process":2,"Payment collection":5,"Order status management":1,"Communication with Amazon":6,"Service offering management":7,"Training & resources":8,"Communication with sellers":4,"Service pricing management":3},
    onboardingChallenge:"Form completion (SPN listing form, Qualtrics onboarding form)",
    onboardingDetail:"Not easy to collect and update the orders, also we often have issues for pull-down the spp list and bulk downloading",
    offerFlex:"Have more information on the list, like resource of order, contact name, etc.",
    priceFlex:"Show the breakdown prices and transparency, easy to let the seller knows",
    orderChallenge:"Hard to update status because we need to search one by one, better to have some remark sections.",
    sellerCommChallenge:"Sellers unresponsive, not understand the pricing.",
    amazonCommIssue:"Delayed responses,Unclear next steps", trainingWanted:"PDF guides/documentation/SOP", likes:"",
    additionalFeedback:"To be more clear for providers to separate from different order type." },
  { date:"3/8/2026 20:15", organization:"E.VAT MASTER", npsGroup:"Detractor", score:6, finished:false,
    improvements:{"Onboarding process":0,"Payment collection":0,"Order status management":0,"Communication with Amazon":0,"Service offering management":0,"Training & resources":0,"Communication with sellers":0,"Service pricing management":0},
    onboardingChallenge:"", onboardingDetail:"", offerFlex:"", priceFlex:"", orderChallenge:"", sellerCommChallenge:"", amazonCommIssue:"", trainingWanted:"", likes:"", additionalFeedback:"" },
  { date:"3/13/2026 19:42", organization:"Shenzhen Jixin Technology Co.,Ltd.", npsGroup:"Passive", score:8, finished:false,
    improvements:{"Onboarding process":0,"Payment collection":0,"Order status management":0,"Communication with Amazon":0,"Service offering management":0,"Training & resources":0,"Communication with sellers":0,"Service pricing management":0},
    onboardingChallenge:"", onboardingDetail:"", offerFlex:"", priceFlex:"", orderChallenge:"", sellerCommChallenge:"", amazonCommIssue:"", trainingWanted:"", likes:"", additionalFeedback:"" },
  { date:"3/25/2026 11:16", organization:"SimplyVAT", npsGroup:"Detractor", score:2, finished:true,
    improvements:{"Onboarding process":6,"Payment collection":7,"Order status management":5,"Communication with Amazon":8,"Service offering management":2,"Training & resources":4,"Communication with sellers":1,"Service pricing management":3},
    onboardingChallenge:"Form completion (SPN listing form, Qualtrics onboarding form)",
    onboardingDetail:"understanding the forms and pricing if it didnt match ours",
    offerFlex:"Being able to access an editable version of our page", priceFlex:"being able to edit ourselves",
    orderChallenge:"not able to add additional people to manage the orders.",
    sellerCommChallenge:"Lack of responses from sellers both in platform and off platform",
    amazonCommIssue:"Unclear next steps", trainingWanted:"Video tutorials,Live webinars", likes:"",
    additionalFeedback:"Unsure of how to promote and ensure visibility of storefront" },
  { date:"3/25/2026 11:48", organization:"AVASK Global Compliance", npsGroup:"Detractor", score:2, finished:true,
    improvements:{"Onboarding process":2,"Payment collection":8,"Order status management":3,"Communication with Amazon":7,"Service offering management":1,"Training & resources":4,"Communication with sellers":5,"Service pricing management":6},
    onboardingChallenge:"Clarity of the onboarding process and communication",
    onboardingDetail:"The onboarding process is difficult. The seller comes through to SPN several times if they select multiple services.",
    offerFlex:"We would like to be able to edit fees, descriptions, offerings ourselves rather than rely on Amazon to do this.",
    priceFlex:"Same as above, allow up to edit, add promotions, include new services.",
    orderChallenge:"We are asked to update it after 30 days however generic conversions are at least 90 days.",
    sellerCommChallenge:"Quite often the sellers are unresponsive.",
    amazonCommIssue:"Multiple messages from different teams on Amazon Seller Services Store",
    trainingWanted:"PDF guides/documentation/SOP,Interactive online courses", likes:"",
    additionalFeedback:"I believe it could be a great tool however, providers should be able to have more editing permissions." },
  { date:"3/25/2026 14:42", organization:"Marosa Ltd", npsGroup:"Passive", score:8, finished:true,
    improvements:{"Onboarding process":1,"Payment collection":2,"Order status management":3,"Communication with Amazon":4,"Service offering management":5,"Training & resources":6,"Communication with sellers":7,"Service pricing management":8},
    onboardingChallenge:"Document submission and verification,Form completion (SPN listing form, Qualtrics onboarding form)",
    onboardingDetail:"The spreadsheet for the fees wasn't user friendly",
    offerFlex:"to Adjust fees", priceFlex:"to Adjust fees", orderChallenge:"na", sellerCommChallenge:"na",
    amazonCommIssue:"Unclear next steps", trainingWanted:"Video tutorials,PDF guides/documentation/SOP,Live webinars", likes:"", additionalFeedback:"na" },
  { date:"3/26/2026 22:07", organization:"EUREP GmbH", npsGroup:"Promoter", score:9, finished:true,
    improvements:{"Onboarding process":0,"Payment collection":0,"Order status management":0,"Communication with Amazon":0,"Service offering management":0,"Training & resources":0,"Communication with sellers":0,"Service pricing management":0},
    onboardingChallenge:"", onboardingDetail:"", offerFlex:"", priceFlex:"", orderChallenge:"", sellerCommChallenge:"",
    amazonCommIssue:"", trainingWanted:"",
    likes:"I can efficiently manage and process multiple orders in one place,I receive a consistent and steady flow of orders,Communication with sellers is straightforward and efficient",
    additionalFeedback:"1. Suggestion on Price Visibility - Currently, prices in the service store are only visible from a seller-facing view. 2. Suggestion on Price Modification Functionality - We suggest allowing service providers to manage price modifications independently." },
  { date:"3/27/2026 5:37", organization:"FZCO Accountants Limited", npsGroup:"Promoter", score:9, finished:true,
    improvements:{"Onboarding process":0,"Payment collection":0,"Order status management":0,"Communication with Amazon":0,"Service offering management":0,"Training & resources":0,"Communication with sellers":0,"Service pricing management":0},
    onboardingChallenge:"", onboardingDetail:"", offerFlex:"", priceFlex:"", orderChallenge:"", sellerCommChallenge:"", amazonCommIssue:"", trainingWanted:"",
    likes:"I can efficiently manage and process multiple orders in one place,I receive a consistent and steady flow of orders,I find partner managers to be responsive and helpful,The onboarding process was quick and easy,Communication with sellers is straightforward and efficient",
    additionalFeedback:"N/A" },
  { date:"3/27/2026 8:30", organization:"Wincomply Service UK Limited", npsGroup:"Promoter", score:10, finished:true,
    improvements:{"Onboarding process":0,"Payment collection":0,"Order status management":0,"Communication with Amazon":0,"Service offering management":0,"Training & resources":0,"Communication with sellers":0,"Service pricing management":0},
    onboardingChallenge:"", onboardingDetail:"", offerFlex:"", priceFlex:"", orderChallenge:"", sellerCommChallenge:"", amazonCommIssue:"", trainingWanted:"",
    likes:"I can efficiently manage and process multiple orders in one place,I receive a consistent and steady flow of orders,I find partner managers to be responsive and helpful,The onboarding process was quick and easy,Communication with sellers is straightforward and efficient",
    additionalFeedback:"The overall experience has been very positive. The platform is clear and well-structured." },
  { date:"3/28/2026 3:43", organization:"Taxually", npsGroup:"Detractor", score:5, finished:true,
    improvements:{"Onboarding process":5,"Payment collection":8,"Order status management":3,"Communication with Amazon":7,"Service offering management":4,"Training & resources":6,"Communication with sellers":1,"Service pricing management":2},
    onboardingChallenge:"Document submission and verification",
    onboardingDetail:"Lots of information/documentation were requested.",
    offerFlex:"quick", priceFlex:"Easy pricing updates.",
    orderChallenge:"Frequent updates, bulk updates not working.",
    sellerCommChallenge:"Multiple communication methods would be beneficial, such as multiple phone numbers.",
    amazonCommIssue:"Unclear next steps", trainingWanted:"PDF guides/documentation/SOP", likes:"",
    additionalFeedback:"Would be good to obtain the Merchant Token when receiving enquiries from CSS." }
];

// ══════════════════════════════════════════════════════════════
// SEED DATA VERSION & LOADER
// Bump SEED_VERSION whenever seed data is updated (new quarter, updated Q1, etc.)
// This ensures all users get the latest data on next visit.
// ══════════════════════════════════════════════════════════════

const SEED_VERSION = '2026-Q1-v1';

const SEED_QUARTERS = {
  Q1: Q1_2026_SEED
  // Q2: Q2_2026_SEED,  ← uncomment when Q2 data is added
  // Q3: Q3_2026_SEED,
  // Q4: Q4_2026_SEED,
};

const STRATEGIC_PROVIDERS = [
  'AVASK Global Compliance', 'Amber Global Finance (shenzhen) Co.ltd', 'BellaCocool GmbH',
  'E.VAT MASTER', 'EUREP GmbH', 'Expandly', 'Safari Star',
  'Sea & Mew Cross-Border Service Group', 'Shenzhen Jixin Technology Co.,Ltd.',
  'Taxually', 'VATAi', 'Wincomply Service UK Limited', 'eLing'
];

(function seedNPSData() {
  const storedVersion = localStorage.getItem('px_seed_version');

  if (storedVersion === SEED_VERSION) return; // Already up to date

  // Overwrite NPS data with latest seed
  const npsData = {};
  Object.entries(SEED_QUARTERS).forEach(([q, data]) => {
    npsData[q] = data;
  });
  localStorage.setItem('px_nps_data', JSON.stringify(npsData));

  // Rebuild tier assignments
  const tiers = {};
  Object.values(SEED_QUARTERS).forEach(arr => {
    arr.forEach(r => {
      if (r.organization) {
        tiers[r.organization] = STRATEGIC_PROVIDERS.includes(r.organization) ? 'Strategic' : 'Mainstream';
      }
    });
  });
  localStorage.setItem('px_provider_tiers', JSON.stringify(tiers));

  // Mark version
  localStorage.setItem('px_seed_version', SEED_VERSION);
})();
