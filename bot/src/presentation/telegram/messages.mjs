const formatHint =
  "Формат: /convert <сумма> <из валюты> <в валюту>\nНапример: /convert 100 USD EUR";

const formatNumber = (value, maximumFractionDigits) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
    useGrouping: true,
  }).format(value);

const formatGreeting = (name) =>
  name
    ? `👋 Привет, ${name}! Я бот-конвертер валют.\nНапиши сумму и две валюты, например:\n/convert 100 USD EUR`
    : "👋 Привет! Я бот-конвертер валют.\nНапиши сумму и две валюты, например:\n/convert 100 USD EUR";

const formatConvertedCurrency = ({
  amount,
  fromCurrency,
  toCurrency,
  date,
  rate,
}) => {
  const convertedAmount = amount * rate;

  return `💱 ${formatNumber(amount, 4)} ${fromCurrency} = ${formatNumber(convertedAmount, 4)} ${toCurrency}\nКурс на ${date}: 1 ${fromCurrency} = ${formatNumber(rate, 5)} ${toCurrency}`;
};

export const renderTelegramMessage = (result) => {
  switch (result?.status) {
    case "greeting":
      return formatGreeting(result.name);
    case "default_help":
      return "Рад буду помочь, выбери команду:\n/start — приветствие\n/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR";
    case "converted":
      return formatConvertedCurrency(result);
    case "invalid_request":
      return `🤔 Не понял запрос.\n${formatHint}`;
    case "unknown_currency":
      return `❌ Не знаю такую валюту (${result.currency}).\n${formatHint}`;
    case "service_unavailable":
      return "⚠️ Сервис курсов сейчас недоступен, попробуй позже.";
    default:
      return null;
  }
};
