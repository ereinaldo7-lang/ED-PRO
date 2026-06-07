// ===============================
// TAX CALCULATOR
// Usado em: Sales (carrinho / venda)
// NÃO altera comportamento atual
// ===============================

export function calculateTax({ price, quantity, tax }) {
  const subtotal = price * quantity;

  // Sem imposto
  if (!tax || !tax.rate) {
    return {
      subtotal,
      tax: 0,
      total: subtotal
    };
  }

  const taxValue = subtotal * (tax.rate / 100);

  return {
    subtotal,
    tax: taxValue,
    total: subtotal + taxValue
  };
}

// ===============================
// FINANCE PRICE CALCULATOR
// Usado em: Finance / Perfis de preço
// NÃO interfere com Sales
// ===============================

export function calculateFinancePrice({
  cost,
  marginPercent = 0,
  taxRate = 0,
  includeTax = false
}) {
  // preço base com margem
  const base = cost + (cost * marginPercent) / 100;

  // imposto incluído no preço
  if (includeTax && taxRate > 0) {
    const subtotal = base / (1 + taxRate);
    const taxValue = base - subtotal;

    return {
      subtotal,
      taxValue,
      total: base,
      profit: subtotal - cost
    };
  }

  // imposto será aplicado depois (ex: sale)
  const taxValue = base * taxRate;

  return {
    subtotal: base,
    taxValue,
    total: base + taxValue,
    profit: base - cost
  };
}

