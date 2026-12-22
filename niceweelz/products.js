/* NICEWEELZ SHOP: this is the only file you edit.
   price : what the customer pays, e.g. "$12". Leave "" to show "Price coming soon".
   link  : the Stripe payment link, e.g. "https://buy.stripe.com/...". Leave "" and the button says "Ask Nick" instead.
   Put sizes, quantity, shipping, local delivery and pickup on the Stripe link itself.
   To add an item, copy a { ... } block. To remove one, delete its block. */
const PRODUCTS = [
  { name: "Car silhouette sticker pack", note: "Die-cut classic coupes, bagged and ready to stick.", art: "photo", img: "img/stickers.jpg", price: "", link: "", feature: true },
  { name: "Winged wheel tee",            note: "The Niceweelz logo across the chest.",                art: "tee",   img: "img/logo.jpg",     price: "", link: "" },
  { name: "Logo sticker",                note: "One winged wheel for a window, toolbox or laptop.",    art: "sticker", img: "img/logo.jpg",   price: "", link: "" },
  { name: "Old money, new light print",  note: "Audi A8, night shoot, wet street.",                    art: "print", img: "img/audi.jpg",     price: "", link: "" },
  { name: "Built for the snow print",    note: "Ford Bronco in snow at blue hour.",                    art: "print", img: "img/bronco.jpg",   price: "", link: "" },
];
