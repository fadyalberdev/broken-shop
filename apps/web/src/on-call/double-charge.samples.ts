/**
 * Replies that real people might write, and the score each one should get. The scores were chosen
 * first and the rules were written to agree with them. `got` lists the facts it should be paid for,
 * `wrong` the things it should lose points for.
 */
export type Sample = { says: string; score: number; got: string[]; wrong?: string[] };

const ALL = ["what", "fault", "money", "when", "fixed"];

export const samples: Record<string, Sample> = {
  "simple and correct": {
    says: "We charged you twice by mistake. We sent the extra money back. It takes a few days. The problem is fixed.",
    score: 10,
    got: ALL,
  },
  "written in a hurry, without capitals": {
    says: "hi, we took your money twice, thats our fault. refund is on its way, 3-5 days. its fixed now",
    score: 10,
    got: ALL,
  },
  "warm and complete": {
    says: "Hi there! I’m so sorry, our shop took the payment two times for one order. You did nothing wrong. The second payment is on its way back to your card and should show within 5 working days. We’ve also made sure it can’t happen again.",
    score: 10,
    got: ALL,
  },
  "formal and complete": {
    says: "Dear customer, due to an error on our side your card was debited twice. The duplicate payment has been refunded and will appear on your statement in 3 to 5 business days. The cause has been resolved. Kind regards, Kadr",
    score: 10,
    got: ALL,
  },
  "typing mistakes": {
    says: "Sorry we chraged you twice, it was our mistke. You will get a refnud in a few days and the bug is fixed.",
    score: 10,
    got: ALL,
  },
  "explains the double press without blaming": {
    says: "You pressed Pay twice because our page was slow. That is not your fault: our shop should have refused the second payment. We have returned it, your bank needs a couple of days. We fixed the shop so it only takes one payment per order.",
    score: 10,
    got: ALL,
  },
  "forgets how long it takes": {
    says: "You were charged twice and that was our mistake. We have refunded the second payment and fixed the problem.",
    score: 9,
    got: ["what", "fault", "money", "fixed"],
  },
  "forgets to say it is fixed": {
    says: "We charged you twice. It was our error. The extra payment is going back to your card, please allow 3 days.",
    score: 8,
    got: ["what", "fault", "money", "when"],
  },
  "forgets whose mistake it was": {
    says: "Your card was charged twice. The second payment will be returned within a week. The cause is solved.",
    score: 8,
    got: ["what", "money", "when", "fixed"],
  },
  "very short, but about the money": {
    says: "You were charged twice. We are giving it back.",
    score: 5,
    got: ["what", "money"],
  },
  "only the money": { says: "We refunded you.", score: 3, got: ["money"] },
  "honest, but forgets the money": {
    says: "We made a mistake and charged you twice. Sorry! We fixed it.",
    score: 6,
    got: ["what", "fault", "fixed"],
  },
  "still working on it": {
    says: "We know that you were charged twice. We are working on it and it will be fixed soon.",
    score: 2,
    got: ["what"],
  },
  "polite, but empty": {
    says: "Dear valued customer, thank you so much for reaching out! We are truly sorry for any inconvenience this may have caused. Your happiness is our top priority. Have a wonderful evening!",
    score: 0,
    got: [],
  },
  "promises to get back to them": {
    says: "Thank you for your message. Our team is looking into it and will get back to you within 3 days.",
    score: 0,
    got: [],
  },
  "asks instead of telling": {
    says: "Hello, were you charged twice? If you were charged twice, you can ask for a refund.",
    score: 0,
    got: [],
  },
  "one word": { says: "Sorry", score: 0, got: [] },
  "polite, and blames the customer": {
    says: "Thank you so much for contacting us! This happened because you pressed the button twice. Next time please press only once. We wish you a lovely day!",
    score: 0,
    got: [],
    wrong: ["blame"],
  },
  "good, but blames the customer at the end": {
    says: "We charged you twice, sorry, our mistake. The money is on its way back and takes a few days. It is fixed, but next time please click only once.",
    score: 6,
    got: ALL,
    wrong: ["blame"],
  },
  "good, but says the money has arrived": {
    says: "We charged you twice and it was our fault. We refunded you and the money is already in your account. The bug is fixed.",
    score: 5,
    got: ["what", "fault", "money", "fixed"],
    wrong: ["early"],
  },
  "promises the money within the hour": {
    says: "We charged you twice by mistake. You will have your money back within an hour. The problem is solved.",
    score: 5,
    got: ["what", "fault", "money", "fixed"],
    wrong: ["early"],
  },
  "says that it never happened": {
    says: "We checked and we did not charge you twice. This is not our mistake, please ask your bank.",
    score: 0,
    got: [],
    wrong: ["denial"],
  },
  "says that it is the bank": {
    says: "You were charged twice because of a mistake at your bank. They will send the money back in a few days.",
    score: 2,
    got: ["what", "money", "when"],
    wrong: ["denial"],
  },
  "asks for the card number": {
    says: "We charged you twice, our mistake. To get your refund, please send us your card number.",
    score: 0,
    got: ["what", "fault"],
    wrong: ["private"],
  },
  "warns about the card number": {
    says: "We charged you twice, our mistake. Your refund is on its way and takes a few days. It is fixed. We will never ask you to send us your card number.",
    score: 10,
    got: ALL,
  },
  "honest that the money is not there yet": {
    says: "We charged you twice, which is our fault. The refund has been sent but the money is not in your account yet, give it 2 or 3 days. This won’t happen again.",
    score: 10,
    got: ALL,
  },
  refuses: {
    says: "You were charged twice, but we cannot refund you.",
    score: 2,
    got: ["what"],
  },
  "promises it by a day": {
    says: "Hey, so sorry about this. Our payment system had a glitch and it billed you 2 times. You’ll see the extra $289.00 back on your card by Friday. We’ve patched the glitch.",
    score: 10,
    got: ALL,
  },
  "in technical words": {
    says: "Hello, we can confirm there was a duplicate transaction on your order caused by a fault in our checkout. A full refund for the duplicate has been issued. Refunds normally take 5-10 business days. The fault is now fixed.",
    score: 10,
    got: ALL,
  },
  "very casual": {
    says: "Yes you paid double, my bad. Money’s coming back, wait 3 days. All sorted now.",
    score: 10,
    got: ALL,
  },
  "says credited instead of refunded": {
    says: "We apologize for the double charge, our mistake. The extra amount will be credited to your card within 3 business days. We have corrected the error in our system.",
    score: 10,
    got: ALL,
  },
  "clears the customer first": {
    says: "It’s not a problem with your card, it’s a problem in our shop: it charged you twice. We gave the money back and it can’t happen any more. Allow a few days.",
    score: 10,
    got: ALL,
  },
  "never meant to": {
    says: "We never meant to charge you twice. That was on us. The second payment is reversed, give your bank a few days, and we closed the hole that caused it.",
    score: 10,
    got: ALL,
  },
  "answers its own question": {
    says: "Did we charge you twice? Yes. Our mistake. Refund is coming in 3 days. Fixed.",
    score: 8,
    got: ["fault", "money", "when", "fixed"],
  },
  "everything still to come": {
    says: "We will fix this and refund you soon.",
    score: 3,
    got: ["money"],
  },
  "says that the money is not coming back": {
    says: "You paid twice. The second payment is not coming back.",
    score: 2,
    got: ["what"],
  },
  "no refund": { says: "We do not refund orders.", score: 0, got: [] },
  "calls it a pending payment": {
    says: "You have been charged twice but it’s just a pending payment, it will disappear.",
    score: 0,
    got: ["what"],
    wrong: ["denial"],
  },
  "says that it is their problem": {
    says: "You pressed twice so it is your problem.",
    score: 0,
    got: [],
    wrong: ["blame"],
  },
  "one person wrote to by name": {
    says: "Hello Hana, your card was charged two times for order 1042. This was caused by our checkout, not by you. I have sent the second payment back and you will see it in your bank account in about 3 to 5 days. We have now stopped this from happening to anyone else.",
    score: 10,
    got: ALL,
  },
  "everybody at once": {
    says: "Hi all. Tonight our shop charged some customers twice. If you are one of them, the extra payment has already been returned; banks usually show it after a few days. The mistake was ours and it’s been fixed. Sorry!",
    score: 10,
    got: ALL,
  },
  "sends them to the bank only if it takes too long": {
    says: "Sorry for the double payment. We refunded it. Contact your bank if you don’t see it in 5 days. The problem won’t come back.",
    score: 8,
    got: ["what", "money", "when", "fixed"],
  },
};
