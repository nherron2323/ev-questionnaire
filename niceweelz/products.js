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
