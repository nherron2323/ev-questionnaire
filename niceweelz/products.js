/* NICEWEELZ SHOP: this is the only file you edit.
   price : what the customer pays, e.g. "$32", or "From $32" when larger sizes cost more. Leave "" to show "Price coming soon".
   link  : where the customer pays. Leave "" and the button says "Ask Nick" instead.
           Tees: the shirt's page in the Printful Quick Store. Stickers and prints: a Stripe payment link.
   Sizes and shipping are chosen on the page the link opens. Never put a Printful or Stripe secret key in this file.
   hide  : true keeps an item out of the shop. Delete it, or set it to false, to show the item.
   To add an item, copy a { ... } block. To remove one, delete its block. */

/* The first tee is also the big one at the top of the page.
   pic is the name of the tee's pictures: img/tees/<pic>-front.jpg and img/tees/<pic>-back.jpg */
const TEES = [
  { name: "Built to be seen",     color: "Black",        pic: "built-to-be-seen",     price: "From $32", link: "https://niceweelz.printful.me/product/built-to-be-seen-tee" },
  { name: "Winged wheel",         color: "Black",        pic: "winged-wheel",         price: "From $32", link: "https://niceweelz.printful.me/product/winged-wheel-tee" },
  { name: "Old money, new light", color: "Forest green", pic: "old-money-new-light",  price: "From $32", link: "https://niceweelz.printful.me/product/old-money-new-light-tee" },
  { name: "Small details",        color: "White",        pic: "small-details",        price: "From $32", link: "https://niceweelz.printful.me/product/small-details-tee" },
  { name: "Wheel chart",          color: "Granite",      pic: "niceweelz-chart",      price: "From $32", link: "https://niceweelz.printful.me/product/wheel-chart-tee" },
  { name: "Roll slow",            color: "Ivory",        pic: "roll-slow",            price: "From $32", link: "https://niceweelz.printful.me/product/roll-slow-tee" },

  { name: "Take the dirt road", color: "Dark grey, grey, navy or tan", pic: "take-the-dirt-road", price: "From $32", link: "https://niceweelz.printful.me/product/take-the-dirt-road-tee" },
  { name: "Lights up", color: "Grey, dark grey, black or tan", pic: "lights-up", price: "From $32", link: "https://niceweelz.printful.me/product/lights-up-tee" },
  { name: "The long way home", color: "Grey, dark grey or black", pic: "the-long-way-home", price: "From $32", link: "https://niceweelz.printful.me/product/the-long-way-home-tee" },
  { name: "Respect your elders: Class of '89", color: "Dark grey, black or grey", pic: "respect-your-elders-89", price: "From $32", link: "https://niceweelz.printful.me/product/respect-your-elders-class-of-89-tee" },
  { name: "Respect your elders: Class of '86", color: "Black, dark grey or navy", pic: "respect-your-elders-86", price: "From $32", link: "https://niceweelz.printful.me/product/respect-your-elders-class-of-86-tee" },
  { name: "Legends never lift", color: "Black, dark grey or navy", pic: "legends-never-lift", price: "From $32", link: "https://niceweelz.printful.me/product/legends-never-lift-tee" },
  { name: "Chase the wind", color: "Black, dark grey or navy", pic: "chase-the-wind", price: "From $32", link: "https://niceweelz.printful.me/product/chase-the-wind-tee" },
  { name: "Empty roads", color: "Black, dark grey or navy", pic: "empty-roads", price: "From $32", link: "https://niceweelz.printful.me/product/empty-roads-tee" },

  { name: "Built for the snow",     color: "Navy",       pic: "built-for-the-snow",   price: "", link: "", hide: true },
  { name: "Night shoot",            color: "Charcoal",   pic: "night-shoot",          price: "", link: "", hide: true },
  { name: "Keep it clean",          color: "Steel blue", pic: "keep-it-clean",        price: "", link: "", hide: true },
  { name: "Round crest",            color: "Burgundy",   pic: "round-crest",          price: "", link: "", hide: true },
  { name: "Wheel stack",            color: "White",      pic: "niceweelz-stack",      price: "", link: "", hide: true },
  { name: "Daily, weekend, winter", color: "Sage",       pic: "daily-weekend-winter", price: "", link: "", hide: true },
];

const PRODUCTS = [
  { name: "Car silhouette sticker pack", note: "Die-cut classic coupes, bagged and ready to stick.", art: "photo",   img: "img/stickers.jpg", price: "", link: "" },
  { name: "Logo sticker",                note: "One winged wheel for a window, toolbox or laptop.",    art: "sticker", img: "img/logo.jpg",     price: "", link: "" },
  { name: "Old money, new light print",  note: "Audi A8, night shoot, wet street.",                    art: "print",   img: "img/audi.jpg",     price: "", link: "" },
  { name: "Built for the snow print",    note: "Ford Bronco in snow at blue hour.",                    art: "print",   img: "img/bronco.jpg",   price: "", link: "" },
];

/* TUFF JUG. JUGS_LIVE false keeps the whole section out of the shop; add ?preview=jugs to the shop address to see it anyway.
   Prices are Tuff Jug's own retail prices from tuffjug.com, checked 2026-12-26. Tuff Jug sets a minimum advertised price
   for dealers, so check any lower price against the dealer portal first.
   pic    : pictures are img/jugs/<pic>-<color>-<cap>.jpg, Tuff Jug's own photos.
   colors : only list the colors you can supply.
   caps   : one entry per cap, price like "$45.99". Buyers add jugs to an order list and pay for it in one go.
   ship   : shipping charged per jug when an order is under JUG_MIN. Claude's suggestion from USPS prices, not confirmed by Nick.
   JUG_MIN: how many jugs an order needs for free direct shipping (N, 2026-12-26). Any mix of sizes counts.
   These are utility jugs. Tuff Jug does not allow them to be sold as fuel or gas cans, so never describe them that way. */
const JUGS_LIVE = false;
const JUG_MIN = 3;
/* The one Stripe payment link for jug orders, made with "Customers choose what to pay". "" sends orders to Nick instead.
   Buyers can change the amount, so before shipping, check that the amount paid matches the number at the end of the
   payment's client reference ID, e.g. 2x5G-Red-Rippercap_SHIP_9998 is $99.98. */
const JUG_PAY = "";
const JUG_COLORS = {
  "Red": "#d3202b", "Yellow": "#f4c915", "Clear": "#e9e4d4", "Kawi Green": "#35c11f", "Orange": "#f26a1b", "Cool Blue": "#1c37c4",
  "White": "#f7f7f4", "Forest Green": "#3d4229", "Desert Tan": "#bfa27a", "Black": "#2a2b2e", "Deep Purple": "#56308f", "Hot Pink": "#ee3d92",
};
const JUGS = [
  { name: "5 gallon jug", pic: "5", size: "20 L", note: "20 x 10 x 10 in, 2.9 lb empty.", ship: 25,
    colors: ["Red", "Yellow", "Clear", "Kawi Green", "Orange", "Cool Blue", "White", "Forest Green", "Desert Tan", "Black", "Deep Purple", "Hot Pink"],
    caps: [ { name: "Auto stop spout", price: "$45.99" }, { name: "Ripper cap", price: "$49.99" }, { name: "Storage cap", price: "$39.99" } ] },
  { name: "2.5 gallon jug", pic: "2-5", size: "10 L", note: "18 x 8 x 8 in, 1.8 lb empty.", ship: 15,
    colors: ["Red", "Clear", "Kawi Green", "Orange", "Cool Blue", "White"],
    caps: [ { name: "Auto stop spout", price: "$39.99" }, { name: "Ripper cap", price: "$44.99" }, { name: "Storage cap", price: "$34.99" } ] },
  { name: "1.25 gallon jug", pic: "1-25", size: "5 L", note: "15 x 6.5 x 6.5 in, 1.2 lb empty.", ship: 12,
    colors: ["Red", "White"],
    caps: [ { name: "Auto stop spout", price: "$28.99" }, { name: "Ripper cap", price: "$33.99" }, { name: "Storage cap", price: "$23.99" } ] },
];
const JUG_PARTS = [
  { name: "Ripper cap",             price: "$27.45", link: "" },
  { name: "Auto stop spout",        price: "From $14.99", link: "" },
  { name: "Storage cap",            price: "$14.69", link: "" },
  { name: "Spout adapter",          price: "$12.79", link: "" },
  { name: "DEF jug",                price: "$49.99", link: "" },
  { name: "Electric transfer pump", price: "$74.99", link: "" },
];
