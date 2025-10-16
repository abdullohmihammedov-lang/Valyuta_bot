const TelegramToken = "8237297617:AAFMVWCdCZbOWng6DdzEhLRVA1IQC1nycA0"
const TelegramBot = require("node-telegram-bot-api")
const axios = require("axios")
const channel = "@demoprojectbot_bot"

const bot = new TelegramBot(TelegramToken, { polling: true })

const API_URL = "https://cbu.uz/oz/arkhiv-kursov-valyut/json/"
const userLegacy = {}

bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id

  try {
    const member = await bot.getChatMember(channel, chatId)
    const status = member.status
    if (['member', 'administrator', 'creator'].includes(status)) {
      return sendMain(chatId)
    } else {
      return askToJoin(chatId)
    }
  } catch (error) {
    console.log(error);
  }

  bot.on("message", async (msg) => {
    const chatId = msg.chat.id
    const text = msg.text

    if (text === "Obunani tekshirish") {
      try {
        const memeber = await bot.getChatMember(channel, chatId)
        const status = memeber.status
        if (['member', 'administrator', 'creator'].includes(status)) {
          return bot.sendMessage(chatId, "Siz botni to'liq ishlatishingiz mumkin!")
        } else {
          return bot.sendMessage(chatId, "Avval obuna bo'ling", {
            reply_markup : {
              inline_keyboard : [[
                {text : "Kanalga o'tish", url : 'https://t.me/demoprojectbot_bot'}
              ]]
            }
          })
        }

      } catch (error) {
        console.log(error);
        
      }
    }
  })

  bot.sendMessage(chatId, "Assalomu alaykum! Valyutani tanlang 👇", {
    reply_markup: {
      keyboard: [
        ["USD", "EUR"],
        ["SAR", "TRY"],
        ["RUB", "CNY"]
      ],
      resize_keyboard: true
    }
  })
})

bot.on("message", async (msg) => {
  const chatID = msg.chat.id
  const text = msg.text

  if (text === "Yangilash") {
    const lastLegacy = userLegacy[chatID]
    if (!lastLegacy) {
      return bot.sendMessage(chatID, "Avval valyutani tanlang!")
    }
    return sendCurrency(chatID, lastLegacy)
  }

  let currencyCode
  if (text === "USD") currencyCode = "USD"
  else if (text === "EUR" || text === "EURO") currencyCode = "EUR"
  else if (text === "SAR") currencyCode = "SAR"
  else if (text === "TRY") currencyCode = "TRY"
  else if (text === "RUB") currencyCode = "RUB"
  else if (text === "CNY") currencyCode = "CNY"
  else return

  userLegacy[chatID] = currencyCode
  sendCurrency(chatID, currencyCode)
})



function askToJoin(chatId){
  bot.sendMessage(chatId, "Botdan to'liq foydalanish uchun avval obuna bo'ling", {
    reply_markup : {
              inline_keyboard : [
                [
                {text : "Kanalga o'tish", url : 'https://t.me/demoprojectbot_bot'}
                ],
                ["Tekshirish"]
            ]
    }
  })
}

function sendMain(chatId){
  bot.sendMessage(chatId, "Obuna tasdiqlandi", {
    reply_markup: {
          keyboard: [
            ["Yangilash"],
            ["USD", "EUR"],
            ["SAR", "TRY"],
            ["RUB", "CNY"]

          ],
          resize_keyboard: true
        }
  })
}


async function sendCurrency(chatId, currencyCode) {
  try {
    const res = await axios.get(API_URL)
    const data = res.data.find((c) => c.Ccy === currencyCode)

    if (!data) {
      return bot.sendMessage(chatId, "Bu valyuta topilmadi 😕")
    }

    const date = data.Date.split(" ")[0].split("-").reverse().join(".")

    bot.sendMessage(
      chatId,
      `💱 *${data.CcyNm_UZ}* kursi:\n\n1 ${data.Ccy} = ${data.Rate} so'm\n📅 Sana: ${date}`,
      {
        parse_mode: "Markdown",
        reply_markup: {
          keyboard: [
            ["Yangilash"],
            ["USD", "EUR"],
            ["SAR", "TRY"],
            ["RUB", "CNY"]

          ],
          resize_keyboard: true
        }
      }
    )
  } catch (error) {
    console.error(error)
    bot.sendMessage(chatId, "❌ Botda hatolik kuzatildi!")
  }
}
