export type MenuProduct = {
  id: string
  name: string
  category: string
  price: number
  description?: string
  ingredients?: string[]
  tag?: string
}

export type MenuExtra = { id: string; name: string; price: number }

export const menuCategories = [
  'Destaques',
  'Bebidas',
  'Hambúrguer gourmet',
  'Porções',
  'Calabresa',
  'Misto quente',
  'Frango',
  'Bauru',
] as const

export const menuProducts: MenuProduct[] = [
  { id: 'cinco-carnes', name: 'Lanche Cinco Carnes', category: 'Destaques', price: 47, tag: 'Lanches novos', description: 'Hambúrguer de costela 220 g recheado com carne seca, presunto, bacon e calabresa.', ingredients: ['Carne seca', 'Presunto', 'Bacon', 'Calabresa', 'Tomate', 'Alface', 'Rúcula'] },
  { id: 'quatro-carnes', name: 'Lanche Quatro Carnes', category: 'Destaques', price: 40, tag: 'Lanches novos', description: 'Hambúrguer de costela 180 g, presunto, bacon e calabresa.', ingredients: ['Presunto', 'Bacon', 'Calabresa', 'Tomate', 'Alface', 'Rúcula'] },
  { id: 'suino', name: 'Lanche Suíno', category: 'Destaques', price: 40, tag: 'Lanches novos', description: 'Hambúrguer suíno 180 g com queijo coalho, bacon, presunto e mussarela.', ingredients: ['Queijo coalho', 'Bacon', 'Presunto', 'Mussarela', 'Tomate', 'Alface', 'Rúcula'] },
  { id: 'frango-queijo-coalho', name: 'Lanche de Frango', category: 'Destaques', price: 40, tag: 'Lanches novos', description: 'Hambúrguer de frango 180 g com queijo coalho, frango, presunto e mussarela.', ingredients: ['Queijo coalho', 'Frango', 'Presunto', 'Mussarela', 'Tomate', 'Alface', 'Rúcula'] },
  { id: 'tres-queijos', name: 'Lanche de Três Queijos', category: 'Destaques', price: 40, tag: 'Lanches novos', description: 'Catupiry empanado 220 g, mussarela e cheddar. Não vai carne.', ingredients: ['Catupiry empanado', 'Mussarela', 'Cheddar', 'Tomate', 'Alface', 'Rúcula'] },
  { id: 'catupiry-empanado', name: 'Catupiry Empanado', category: 'Hambúrguer gourmet', price: 14 },
  { id: 'hamburguer-costela', name: 'Hambúrguer Costela', category: 'Hambúrguer gourmet', price: 16 },
  { id: 'costela-carne-seca', name: 'Hambúrguer Costela com Carne Seca', category: 'Hambúrguer gourmet', price: 21 },
  { id: 'frango-coalho-gourmet', name: 'Hambúrguer de Frango com Queijo Coalho', category: 'Hambúrguer gourmet', price: 14 },
  { id: 'porco-coalho-gourmet', name: 'Hambúrguer de Porco com Queijo Coalho', category: 'Hambúrguer gourmet', price: 14 },
  { id: 'batata-300', name: 'Batata Frita – 300 g', category: 'Porções', price: 27 },
  { id: 'batata-500', name: 'Batata Frita – 500 g', category: 'Porções', price: 33 },
  { id: 'batata-bacon-catupiry-300', name: 'Batata Frita com Bacon e Catupiry – 300 g', category: 'Porções', price: 30 },
  { id: 'batata-bacon-catupiry-500', name: 'Batata Frita com Bacon e Catupiry – 500 g', category: 'Porções', price: 36 },
  { id: 'x-calabresa', name: 'X-Calabresa', category: 'Calabresa', price: 33, description: 'Calabresa, cebola, presunto, mussarela e salada.', ingredients: ['Calabresa', 'Cebola', 'Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'x-calabresa-hamburguer', name: 'X-Calabresa Hambúrguer', category: 'Calabresa', price: 36, description: 'Calabresa, hambúrguer, cebola, presunto, mussarela e salada.', ingredients: ['Calabresa', 'Hambúrguer', 'Cebola', 'Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'x-calabresa-catupiry', name: 'X-Calabresa Catupiry', category: 'Calabresa', price: 36, description: 'Calabresa, cebola, catupiry, presunto, mussarela e salada.', ingredients: ['Calabresa', 'Cebola', 'Catupiry', 'Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'misto-quente', name: 'Misto Quente', category: 'Misto quente', price: 26, description: 'Presunto, mussarela e salada.', ingredients: ['Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'americano', name: 'Americano', category: 'Misto quente', price: 29, description: 'Ovo, presunto, mussarela e salada.', ingredients: ['Ovo', 'Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'x-frango', name: 'X-Frango', category: 'Frango', price: 32, description: 'Frango, presunto, mussarela e salada.', ingredients: ['Frango', 'Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'x-frango-milho', name: 'X-Frango Milho', category: 'Frango', price: 34, description: 'Frango, milho, presunto, mussarela e salada.', ingredients: ['Frango', 'Milho', 'Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'x-frango-calabresa', name: 'X-Frango Calabresa', category: 'Frango', price: 34, description: 'Frango, calabresa, presunto, mussarela e salada.', ingredients: ['Frango', 'Calabresa', 'Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'x-frango-bacon', name: 'X-Frango Bacon', category: 'Frango', price: 37, description: 'Frango, bacon, presunto, mussarela e salada.', ingredients: ['Frango', 'Bacon', 'Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'x-frango-catupiry', name: 'X-Frango Catupiry', category: 'Frango', price: 37, description: 'Frango, catupiry, presunto, mussarela e salada.', ingredients: ['Frango', 'Catupiry', 'Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'x-frango-tudo', name: 'X-Frango Tudo', category: 'Frango', price: 46, description: 'Frango, bacon, calabresa, milho, ovo, presunto, mussarela e salada.', ingredients: ['Frango', 'Bacon', 'Calabresa', 'Milho', 'Ovo', 'Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'x-frango-tudo-catupiry', name: 'X-Frango Tudo Catupiry', category: 'Frango', price: 48, description: 'Frango, bacon, calabresa, milho, ovo, catupiry, presunto, mussarela e salada.', ingredients: ['Frango', 'Bacon', 'Calabresa', 'Milho', 'Ovo', 'Catupiry', 'Presunto', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'bauru-presunto', name: 'Bauru de Presunto', category: 'Bauru', price: 29, description: 'Presunto, mussarela, cebola e salada.', ingredients: ['Presunto', 'Mussarela', 'Cebola', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'bauru-hamburguer', name: 'Bauru de Hambúrguer', category: 'Bauru', price: 34, description: '2 hambúrgueres, cebola, mussarela e salada.', ingredients: ['Hambúrguer', 'Cebola', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'bauru-frango', name: 'Bauru Frango', category: 'Bauru', price: 39, description: '200 g de filé de frango, cebola, mussarela e salada.', ingredients: ['Filé de frango', 'Cebola', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'bauru-file-mignon', name: 'Bauru de Filé Mignon', category: 'Bauru', price: 56, description: '250 g de filé mignon, cebola, mussarela e salada.', ingredients: ['Filé mignon', 'Cebola', 'Mussarela', 'Alface', 'Tomate', 'Rúcula'] },
  { id: 'coca-cola-350', name: 'Coca-Cola 350 ml', category: 'Bebidas', price: 7 },
  { id: 'coca-cola-600', name: 'Coca-Cola 600 ml', category: 'Bebidas', price: 9 },
  { id: 'coca-cola-1l', name: 'Coca-Cola 1 L', category: 'Bebidas', price: 10 },
  { id: 'coca-cola-2l', name: 'Coca-Cola 2 L', category: 'Bebidas', price: 17 },
  { id: 'coca-cola-ks', name: 'Coca-Cola KS', category: 'Bebidas', price: 4.5 },
  { id: 'guarana-kuat-350', name: 'Guaraná Kuat 350 ml', category: 'Bebidas', price: 6 },
  { id: 'guarana-devito-600', name: 'Guaraná Devito 600 ml', category: 'Bebidas', price: 7 },
  { id: 'guarana-devito-2l', name: 'Guaraná Devito 2 L', category: 'Bebidas', price: 11 },
  { id: 'sprite-350', name: 'Sprite 350 ml', category: 'Bebidas', price: 6 },
  { id: 'sprite-lemon-fresh-510', name: 'Sprite Lemon Fresh 510 ml', category: 'Bebidas', price: 7 },
  { id: 'suco-del-valle-1l', name: 'Suco Del Valle 1 L', category: 'Bebidas', price: 9 },
  { id: 'agua-mineral-510', name: 'Água Mineral 510 ml', category: 'Bebidas', price: 5 },
  { id: 'agua-mineral-gas-500', name: 'Água Mineral com Gás 500 ml', category: 'Bebidas', price: 6 },
]

]

export const menuExtras: MenuExtra[] = [
  { id: 'bacon', name: 'Bacon', price: 8 },
  { id: 'batata-palha', name: 'Batata palha', price: 3 },
  { id: 'cheddar', name: 'Cheddar', price: 7 },
  { id: 'calabresa', name: 'Calabresa', price: 8 },
  { id: 'catupiry', name: 'Catupiry', price: 7 },
  { id: 'frango', name: 'Frango', price: 7 },
  { id: 'salsicha', name: 'Salsicha', price: 3 },
  { id: 'cebola', name: 'Cebola', price: 3 },
  { id: 'salada', name: 'Salada', price: 4 },
  { id: 'hamburguer', name: 'Hambúrguer', price: 8 },
  { id: 'milho', name: 'Milho', price: 5 },
  { id: 'mussarela', name: 'Mussarela', price: 7 },
  { id: 'ovo', name: 'Ovo', price: 4 },
  { id: 'presunto', name: 'Presunto', price: 7 },
  { id: 'selar-queijo', name: 'Selar com queijo', price: 10 },
  { id: 'gelo-limao', name: 'Gelo e limão', price: 2 },
