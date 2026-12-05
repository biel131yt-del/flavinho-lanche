import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ShoppingBag, MapPin, Clock3, Bike, Store, Plus, Minus, Trash2, X, ArrowRight, MessageCircle, Search, Check, ChevronLeft, ChevronDown, Leaf, CreditCard, Banknote, Smartphone, SearchX } from 'lucide-react'
import { menuExtras, menuProducts, type MenuProduct } from './menu'
import { getDeliveryFee } from './delivery'

type CartLine = {
  lineId: string
  productId: string
  name: string
  price: number
  quantity: number
  extras: { id: string; name: string; price: number }[]
  removed: string[]
  note: string
}
type OrderType = '' | 'delivery' | 'pickup'
type PaymentMethod = '' | 'pix' | 'cash' | 'card'

type CheckoutData = {
  name: string
  orderType: OrderType
  street: string
  number: string
  neighborhood: string
  reference: string
  payment: PaymentMethod
  needsChange: boolean
  changeFor: string
  allergyNote: string
}

const whatsapp = '5517996734368'
const address = 'R. Maranhão, 2241 - Centro, Catanduva - SP, 15800-020'
const money = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
const blankCheckout: CheckoutData = { name: '', orderType: '', street: '', number: '', neighborhood: '', reference: '', payment: '', needsChange: false, changeFor: '', allergyNote: '' }
const safeFoodExtras = menuExtras.filter(extra => extra.id !== 'gelo-limao')

export default function App() {
  const [scrolled, setScrolled] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [cart, setCart] = useState<CartLine[]>([])
  const [cartReady, setCartReady] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string>('Lanches')
  const [search, setSearch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<MenuProduct | null>(null)
  const [selectedExtras, setSelectedExtras] = useState<string[]>([])
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([])
  const [itemNote, setItemNote] = useState('')
  const [selectedQuantity, setSelectedQuantity] = useState(1)
  const [cartNotice, setCartNotice] = useState('')
  const [showAddChoice, setShowAddChoice] = useState(false)
  const [cartBump, setCartBump] = useState(false)
  const [editingLineId, setEditingLineId] = useState<string | null>(null)
  const [showIngredientOptions, setShowIngredientOptions] = useState(false)
  const [showExtraOptions, setShowExtraOptions] = useState(false)
  const [checkout, setCheckout] = useState<CheckoutData>(blankCheckout)
  const [whatsappOpened, setWhatsappOpened] = useState(false)

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = useMemo(() => cart.reduce((sum, item) => sum + (item.price + item.extras.reduce((extraSum, extra) => extraSum + extra.price, 0)) * item.quantity, 0), [cart])
  const deliveryFee = checkout.orderType === 'delivery' ? getDeliveryFee(checkout.neighborhood) : 0
  const isDialogOpen = cartOpen || selectedProduct !== null

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR')
    return menuProducts.filter(product => {
      const matchesCategory = activeCategory === 'Bebidas' ? product.category === 'Bebidas' : product.category !== 'Bebidas'
      const searchable = `${product.name} ${product.category} ${product.description ?? ''}`.toLocaleLowerCase('pt-BR')
      return matchesCategory && (!term || searchable.includes(term))
    })
  }, [activeCategory, search])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 90)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    try {
      const saved = localStorage.getItem('flavinho-cart-v1')
      if (saved) setCart(JSON.parse(saved) as CartLine[])
    } catch {
      localStorage.removeItem('flavinho-cart-v1')
    } finally {
      setCartReady(true)
    }
  }, [])

  useEffect(() => {
    if (cartReady) localStorage.setItem('flavinho-cart-v1', JSON.stringify(cart))
  }, [cart, cartReady])

  useEffect(() => {
    if (!isDialogOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCartOpen(false)
        setSelectedProduct(null)
        setCartNotice('')
        setCheckoutOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isDialogOpen])

  function goToMenu() {
    document.getElementById('cardapio')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function openProduct(product: MenuProduct, item?: CartLine) {
    setEditingLineId(item?.lineId ?? null)
    setSelectedExtras(item?.extras.map(extra => extra.id) ?? [])
    setRemovedIngredients(item?.removed ?? [])
    setItemNote(item?.note ?? '')
    setSelectedQuantity(item?.quantity ?? 1)
    setShowIngredientOptions(false)
    setShowExtraOptions(false)
    setCartOpen(false)
    setSelectedProduct(product)
  }

  function notifyCart(message: string) {
    setCartNotice(message)
  }

  function editCartItem(item: CartLine) {
    const product = menuProducts.find(product => product.id === item.productId)
    if (product) openProduct(product, item)
  }

  function closeProductDialog() {
    setSelectedProduct(null)
    if (editingLineId) {
      setEditingLineId(null)
      setCartOpen(true)
    }
  }

  function addSelectedProduct() {
    if (!selectedProduct) return
    const extras = selectedProduct.category === 'Bebidas' ? [] : safeFoodExtras.filter(extra => selectedExtras.includes(extra.id))

    if (editingLineId) {
      setCart(current => current.map(item => item.lineId === editingLineId
        ? { ...item, quantity: selectedQuantity, extras, removed: removedIngredients, note: itemNote.trim() }
        : item))
      setSelectedProduct(null)
      setEditingLineId(null)
      setCartOpen(true)
      notifyCart('Alterações salvas no carrinho.')
      return
    }

    const line: CartLine = {
      lineId: Date.now().toString() + '-' + Math.random().toString(36).slice(2, 8),
      productId: selectedProduct.id,
      name: selectedProduct.name,
      price: selectedProduct.price,
      quantity: selectedQuantity,
      extras,
      removed: removedIngredients,
      note: itemNote.trim(),
    }
    setCart(current => [...current, line])
    setCartBump(true)
    window.setTimeout(() => setCartBump(false), 650)
    setSelectedProduct(null)
    setWhatsappOpened(false)
    setCartNotice(selectedProduct.name + ' adicionado ao carrinho.')
    setShowAddChoice(true)
  }

  function setQuantity(lineId: string, next: number) {
    setCart(current => next <= 0 ? current.filter(row => row.lineId !== lineId) : current.map(row => row.lineId === lineId ? { ...row, quantity: next } : row))
  }

  function toggleExtra(id: string) {
    setSelectedExtras(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  }

  function toggleRemoved(ingredient: string) {
    setRemovedIngredients(current => current.includes(ingredient) ? current.filter(item => item !== ingredient) : [...current, ingredient])
  }

  function openCart() {
    setCartNotice('')
    setShowAddChoice(false)
    setSelectedProduct(null)
    setCartOpen(true)
    setCheckoutOpen(false)
  }

  function prepareCheckout() {
    setShowAddChoice(false)
    setCartNotice('')
    setCartOpen(true)
    setCheckoutOpen(true)
  }

  function finishOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const addressLines = checkout.orderType === 'delivery'
      ? [`Endereço: ${checkout.street.trim()}, ${checkout.number.trim()}`, checkout.neighborhood.trim() ? `Bairro: ${checkout.neighborhood.trim()}` : '', checkout.reference.trim() ? `Referência: ${checkout.reference.trim()}` : ''].filter(Boolean).join('\n')
      : `Retirada no local: ${address}`
    const paymentName = checkout.payment === 'pix' ? 'Pix' : checkout.payment === 'cash' ? 'Dinheiro' : 'Cartão'
    const itemLines = cart.map(item => {
      const linePrice = item.price + item.extras.reduce((sum, extra) => sum + extra.price, 0)
      const details = [
        ...item.extras.map(extra => `+ ${extra.name} (${money(extra.price)})`),
        ...item.removed.map(name => `sem ${name}`),
        item.note ? `Obs.: ${item.note}` : '',
      ].filter(Boolean)
      return `${item.quantity}x ${item.name} - ${money(linePrice * item.quantity)}${details.length ? `\n   ${details.join(' · ')}` : ''}`
    }).join('\n')
    const changeLine = checkout.payment === 'cash' && checkout.needsChange ? `\nTroco para: ${money(Number(checkout.changeFor))}` : ''
    const deliveryLine = checkout.orderType === 'delivery' ? '\nTaxa de entrega: confirmar com a loja pelo WhatsApp' : ''
    const message = [
      `Olá! Quero fazer um pedido na Flavinho's Lanches.`,
      `\nNome: ${checkout.name.trim()}`,
      `Tipo: ${checkout.orderType === 'delivery' ? 'Entrega' : 'Retirada no local'}`,
      addressLines,
      `Pagamento: ${paymentName}${changeLine}`,
      checkout.allergyNote.trim() ? `\nAlergias/restrições informadas: ${checkout.allergyNote.trim()}\nAtenção: confirmar diretamente com a loja se o preparo é seguro.` : '',
      `\nItens:\n${itemLines}`,
      `\nSubtotal dos itens: ${money(total)}${deliveryLine}`,
      checkout.orderType === 'delivery' && deliveryFee !== null ? `\nTaxa de entrega: ${money(deliveryFee)}\nTotal previsto: ${money(total + deliveryFee)}` : '',
      `\nPor favor, confirme meu pedido.`,
    ].join('\n')
    const url = `https://api.whatsapp.com/send?phone=${whatsapp}&text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    setWhatsappOpened(true)
  }

  return <>
    <header className={`topbar ${scrolled ? 'topbar-visible' : ''}`} aria-hidden={!scrolled}>
      <a className="brand fixed-brand" href="#inicio" tabIndex={scrolled ? 0 : -1} aria-label="Flavinho's Lanches, início"><img src="/flavinho-logo.png" alt="Flavinho's Lanches" /></a>
      <a className="bar-address" href="https://maps.google.com/?q=R.+Maranh%C3%A3o,+2241,+Catanduva" target="_blank" rel="noreferrer" tabIndex={scrolled ? 0 : -1}><MapPin size={16}/><span>Catanduva, SP</span></a>
      <button className={"cart-trigger " + (cartBump ? "cart-bump" : "")} onClick={openCart} tabIndex={scrolled ? 0 : -1} aria-label={`Abrir carrinho, ${itemCount} ${itemCount === 1 ? 'item' : 'itens'}`}><ShoppingBag size={19}/><span>Carrinho</span><b>{itemCount}</b></button>
    </header>

    <main id="inicio">
      <section className="hero" aria-labelledby="hero-title">
        <img className="hero-photo" src="/hero-flavinho.webp" alt="Fachada iluminada do Flavinho's Lanches em uma noite movimentada" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="hero-nav"><a className="hero-logo" href="#inicio" aria-label="Flavinho's Lanches, início"><img className="hero-logo-image" src="/flavinho-logo.png" alt="" aria-hidden="true" /></a><span className="open-pill"><i/> ATENDIMENTO NOTURNO</span></div>
        <div className="hero-copy">
          <div className="eyebrow"><span/> O SABOR QUE REÚNE</div>
          <h1 id="hero-title">A fome bateu?<br/><em>Deixa com a gente.</em></h1>
          <p>Lanches caprichados, preparados na hora e prontos para fazer sua noite mais gostosa.</p>
          <div className="hero-actions"><button className="primary-button" onClick={goToMenu}>Fazer Pedido <ArrowRight size={18}/></button><a className="secondary-button" href="#como-pedir">Conheça a casa</a></div>
          <div className="hero-notes"><span>Delivery</span><span>Retirada no local</span></div>
        </div>
        <a className="hero-location" href="https://maps.google.com/?q=R.+Maranh%C3%A3o,+2241,+Centro,+Catanduva,+SP" target="_blank" rel="noreferrer"><MapPin size={16}/><span>R. Maranhão, 2241<br/><small>Centro · Catanduva</small></span><ArrowRight size={16}/></a>
        <div className="hero-bottom"><span>FLAVINHO'S LANCHES · CATANDUVA</span><span>NOITE BOA COMEÇA AQUI <span className="sun-mark" aria-hidden="true">✦</span></span></div>
      </section>

      <section className="intro" id="como-pedir">
        <div className="intro-label"><span className="spark" aria-hidden="true" /> FEITO NA HORA, FEITO PRA VOCÊ</div>
        <div className="intro-content"><h2>Uma pausa gostosa<br/>no meio da sua noite.</h2><div className="intro-side"><p>Reúna a família, chame os amigos ou aproveite seu momento. Escolha seus favoritos e peça sem complicação.</p><button className="text-link" onClick={goToMenu}>Ver o cardápio <ArrowRight size={16}/></button></div></div>
        <div className="service-grid"><article><span className="service-icon" aria-hidden="true">01</span><div><h3>Receba em casa</h3><p>Peça pelo WhatsApp e confirme a taxa para o seu endereço.</p></div></article><article><span className="service-icon" aria-hidden="true">02</span><div><h3>Retire no local</h3><p>Faça seu pedido e venha buscar na nossa casa, no Centro.</p></div></article><article><span className="service-icon" aria-hidden="true">03</span><div><h3>À noite, do seu jeito</h3><p>Atendemos de quarta a domingo, das 18h30 à meia-noite.</p></div></article></div>
      </section>

      <section className="menu-section" id="cardapio" aria-labelledby="menu-title">
        <div className="menu-heading">
          <div><div className="intro-label"><span className="spark" aria-hidden="true" /> ESCOLHA SEUS FAVORITOS</div><h2 id="menu-title">Cardápio</h2><p>Escolha uma categoria, selecione os itens e monte seu pedido.</p></div>
          <label className="menu-search"><Search size={18}/><span className="sr-only">Buscar no cardápio</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Buscar no cardápio" /></label>
        </div>
        <div className="category-switch" role="tablist" aria-label="Categorias do cardápio">
          {(['Lanches', 'Bebidas'] as const).map(category => <button key={category} type="button" role="tab" className={`category-tab ${activeCategory === category ? 'active' : ''}`} onClick={() => { setActiveCategory(category); setSearch('') }} aria-selected={activeCategory === category}>
            <strong>{category}</strong><small>{category === 'Lanches' ? 'Feitos na hora' : 'Para acompanhar'}</small>
          </button>)}
        </div>
        <div className="menu-result-line"><span>{filteredProducts.length} {filteredProducts.length === 1 ? 'opção' : 'opções'}</span><span>Preços em reais</span></div>
        {filteredProducts.length ? <div className="product-grid">{filteredProducts.map(product => <article className="product-card" key={product.id}>
          <div className="product-card-top"><span className="product-category">{product.tag ?? product.category}</span></div>
          <h3>{product.name}</h3>
          {product.description ? <p>{product.description}</p> : <p className="product-description-empty">{product.category === "Bebidas" ? "Bebida gelada para acompanhar seu pedido." : "Preparado na hora. Adicione ao pedido e escolha os adicionais."}</p>}
          <div className="product-card-bottom"><strong>{money(product.price)}</strong><button onClick={() => openProduct(product)} aria-label={"Escolher " + product.name}>{product.category === 'Bebidas' ? 'Escolher esta bebida' : 'Escolher este lanche'} <ArrowRight size={16}/></button></div>
        </article>)}</div> : <div className="no-results"><SearchX size={25}/><h3>Não encontramos esse item</h3><p>Tente outro nome ou altere a categoria selecionada.</p><button className="text-link" onClick={() => { setSearch(''); setActiveCategory('Lanches') }}>Limpar busca</button></div>}
        <p className="menu-note">Os adicionais são opcionais. A taxa de entrega é confirmada pelo WhatsApp conforme o endereço.</p>
      </section>

      <section className="order-how" aria-labelledby="order-how-title"><div className="order-how-copy"><div className="intro-label"><span className="spark" aria-hidden="true" /> PEDIR É FÁCIL</div><h2 id="order-how-title">Do seu jeito,<br/>sem complicação.</h2></div><ol><li><span>01</span><div><b>Escolha seus itens</b><p>Veja ingredientes e adicione extras se quiser.</p></div></li><li><span>02</span><div><b>Revise o carrinho</b><p>Escolha entrega ou retirada e informe o pagamento.</p></div></li><li><span>03</span><div><b>Confirme pelo WhatsApp</b><p>A loja combina a taxa de entrega e confirma seu pedido.</p></div></li></ol></section>
    </main>

    {itemCount > 0 && <button className="mobile-cart" onClick={openCart} style={showAddChoice ? { display: 'none' } : undefined}><ShoppingBag size={19}/><span>Ver carrinho · {itemCount} {itemCount === 1 ? 'item' : 'itens'}</span><strong>{money(total)}</strong></button>}

    {selectedProduct && <div className="overlay detail-overlay" onMouseDown={event => { if (event.target === event.currentTarget) closeProductDialog() }}><section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title">
      <div className="detail-head"><div><span className="eyebrow"><span/> {editingLineId ? 'EDITAR ITEM DO CARRINHO' : selectedProduct.category === 'Bebidas' ? 'BEBIDA PARA ACOMPANHAR' : 'ESCOLHA SEU LANCHE'}</span><h2 id="product-dialog-title">{selectedProduct.name}</h2></div><button className="close-button" onClick={closeProductDialog} aria-label="Fechar detalhes"><X/></button></div>
      {selectedProduct.description && <p className="detail-description">{selectedProduct.description}</p>}
      <div className="detail-price-row"><span>Valor do item</span><strong>{money(selectedProduct.price)}</strong></div>
      {selectedProduct.ingredients && selectedProduct.ingredients.length > 0 && <div className="optional-edit"><button className="optional-toggle" type="button" aria-expanded={showIngredientOptions} onClick={() => setShowIngredientOptions(value => !value)}><span><strong>Quer retirar algum ingrediente?</strong><small>Opcional. O lanche vem como descrito.</small></span><ChevronDown className={showIngredientOptions ? 'rotated' : ''} size={18}/></button>{showIngredientOptions && <fieldset className="detail-fieldset"><legend>Escolha o que deseja retirar</legend><p>Marque apenas os ingredientes que prefere sem.</p><div className="remove-ingredients">{[...new Set(selectedProduct.ingredients)].map(ingredient => <label className={"remove-option " + (removedIngredients.includes(ingredient) ? "selected" : "")} key={ingredient}><input type="checkbox" checked={removedIngredients.includes(ingredient)} onChange={() => toggleRemoved(ingredient)}/><span>{removedIngredients.includes(ingredient) ? "Sem " + ingredient.toLocaleLowerCase('pt-BR') : ingredient}</span></label>)}</div></fieldset>}</div>}
      {selectedProduct.category !== 'Bebidas' && <div className="optional-edit"><button className="optional-toggle" type="button" aria-expanded={showExtraOptions} onClick={() => setShowExtraOptions(value => !value)}><span><strong>Deseja acrescentar algum adicional?</strong><small>Opcional. Toque para ver as opções e os valores.</small></span><ChevronDown className={showExtraOptions ? 'rotated' : ''} size={18}/></button>{showExtraOptions && <fieldset className="detail-fieldset extras-fieldset"><legend>Adicionais disponíveis</legend><div className="extras-list">{safeFoodExtras.map(extra => <label className="extra-option" key={extra.id}><span className="extra-option-name"><input type="checkbox" checked={selectedExtras.includes(extra.id)} onChange={() => toggleExtra(extra.id)}/><span className="checkmark"><Check size={13}/></span>{extra.name}</span><strong>+ {money(extra.price)}</strong></label>)}</div></fieldset>}</div>}
      {selectedProduct.category !== 'Bebidas' && <label className="field-label item-note-label">Observação do item <span>opcional</span><textarea value={itemNote} onChange={event => setItemNote(event.target.value)} maxLength={180} placeholder="Ex.: cortar ao meio" rows={2}/></label>}
      <div className="product-modal-footer">
        <div className="modal-quantity" aria-label="Quantidade">
          <button type="button" onClick={() => setSelectedQuantity(value => Math.max(1, value - 1))} aria-label="Diminuir quantidade"><Minus size={16}/></button><span>{selectedQuantity}</span><button type="button" onClick={() => setSelectedQuantity(value => value + 1)} aria-label="Aumentar quantidade"><Plus size={16}/></button>
        </div>
        <button className="primary-button add-to-cart" onClick={addSelectedProduct}>{editingLineId ? 'Salvar alterações' : 'Adicionar'} <span>{money((selectedProduct.price + (selectedProduct.category === 'Bebidas' ? 0 : safeFoodExtras.filter(extra => selectedExtras.includes(extra.id)).reduce((sum, extra) => sum + extra.price, 0))) * selectedQuantity)}</span>{editingLineId ? <Check size={18}/> : <ShoppingBag size={18}/>}</button>
      </div>
    </section></div>}

    {showAddChoice && cartNotice && <div className="add-choice" role="status" aria-live="polite"><span className="add-choice-check"><Check size={18}/></span><div className="add-choice-copy"><strong>Adicionado ao carrinho</strong><span>{cartNotice.replace(' adicionado ao carrinho.', '')}</span></div><button className="add-choice-continue" onClick={() => setShowAddChoice(false)}>Continuar comprando</button><button className="add-choice-finish" onClick={prepareCheckout}>Finalizar pedido <ArrowRight size={16}/></button><button className="add-choice-close" onClick={() => setShowAddChoice(false)} aria-label="Fechar aviso"><X size={16}/></button></div>}

    {cartOpen && <div className="overlay cart-overlay" onMouseDown={event => { if (event.target === event.currentTarget) { setCartOpen(false); setCheckoutOpen(false) } }}><aside className="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <div className="cart-head"><div>{checkoutOpen && <button className="back-link" onClick={() => { setCheckoutOpen(false); setWhatsappOpened(false) }}><ChevronLeft size={16}/> Voltar ao carrinho</button>}<span className="eyebrow"><span/> {checkoutOpen ? 'QUASE LÁ' : 'SEU PEDIDO'}</span><h2 id="cart-title">{checkoutOpen ? 'Finalizar compra' : 'Carrinho'} <small>({itemCount})</small></h2></div><button className="close-button" onClick={() => { setCartOpen(false); setCheckoutOpen(false) }} aria-label="Fechar carrinho"><X/></button></div>
      {!checkoutOpen ? <>
        {cart.length ? <><div className="cart-empty-note"><ShoppingBag size={19}/><p>Confira os itens e quantidades antes de continuar.</p></div><div className="cart-lines">{cart.map(item => {
          const lineTotal = item.price + item.extras.reduce((sum, extra) => sum + extra.price, 0)
          return <div className="cart-line" key={item.lineId}><div className="cart-line-description"><b>{item.name}</b><span>{money(lineTotal)} cada</span>{item.extras.length > 0 && <small>+ {item.extras.map(extra => extra.name).join(', ')}</small>}{item.removed.length > 0 && <small>Sem {item.removed.map(name => name.toLocaleLowerCase('pt-BR')).join(', ')}</small>}{item.note && <small>Obs.: {item.note}</small>}<button className="edit-cart-item" onClick={() => editCartItem(item)}>Editar item</button></div><div className="quantity"><button onClick={() => setQuantity(item.lineId, item.quantity - 1)} aria-label={`Diminuir ${item.name}`}><Minus size={15}/></button><b>{item.quantity}</b><button onClick={() => setQuantity(item.lineId, item.quantity + 1)} aria-label={`Aumentar ${item.name}`}><Plus size={15}/></button><button className="remove" onClick={() => setQuantity(item.lineId, 0)} aria-label={`Remover ${item.name}`}><Trash2 size={15}/></button></div></div>
        })}</div><div className="cart-total"><span>Subtotal dos itens</span><b>{money(total)}</b></div><p className="cart-footnote">{checkout.orderType === 'delivery' ? 'A taxa de entrega será confirmada pelo WhatsApp.' : 'A entrega, se escolhida, é combinada no WhatsApp.'}</p><button className="primary-button checkout" onClick={prepareCheckout}>Finalizar compra <ArrowRight size={18}/></button><button className="continue-shopping" onClick={() => { setCartOpen(false); goToMenu() }}>Continuar comprando</button></> : <div className="empty-cart"><span><ShoppingBag size={28}/></span><h3>Seu carrinho está vazio</h3><p>Volte ao cardápio e escolha seus lanches.</p><button className="secondary-button" onClick={() => { setCartOpen(false); setCheckoutOpen(false); goToMenu() }}>Ver cardápio</button></div>}
      </> : <form className="checkout-form" onSubmit={finishOrder}>
        {whatsappOpened && <div className="whatsapp-opened" role="status"><MessageCircle size={18}/><span>O WhatsApp foi aberto. Envie a mensagem para confirmar seu pedido.</span></div>}
        <div className="checkout-section"><label className="field-label" htmlFor="customer-name">Seu nome <span>obrigatório</span></label><input id="customer-name" name="name" required autoComplete="name" maxLength={80} value={checkout.name} onChange={event => setCheckout(current => ({ ...current, name: event.target.value }))} placeholder="Como podemos chamar você?"/></div>
        <fieldset className="checkout-section checkout-choice"><legend>Como quer receber? <span>obrigatório</span></legend><div className="choice-cards"><label className={`choice-card ${checkout.orderType === 'delivery' ? 'selected' : ''}`}><input type="radio" name="orderType" required checked={checkout.orderType === 'delivery'} onChange={() => setCheckout(current => ({ ...current, orderType: 'delivery' }))}/><Bike size={19}/><span><b>Entrega</b><small>Receba no seu endereço</small></span></label><label className={`choice-card ${checkout.orderType === 'pickup' ? 'selected' : ''}`}><input type="radio" name="orderType" required checked={checkout.orderType === 'pickup'} onChange={() => setCheckout(current => ({ ...current, orderType: 'pickup' }))}/><Store size={19}/><span><b>Retirada</b><small>Rua Maranhão, 2241</small></span></label></div></fieldset>
        {checkout.orderType === 'delivery' && <div className="checkout-section address-fields"><p className="section-caption">Onde entregamos?</p><label className="field-label" htmlFor="delivery-street">Rua ou avenida</label><input id="delivery-street" required autoComplete="address-line1" value={checkout.street} onChange={event => setCheckout(current => ({ ...current, street: event.target.value }))} placeholder="Nome da rua"/><div className="address-row"><label className="field-label" htmlFor="delivery-number">Número<input id="delivery-number" required inputMode="numeric" value={checkout.number} onChange={event => setCheckout(current => ({ ...current, number: event.target.value }))} placeholder="Nº"/></label><label className="field-label" htmlFor="delivery-neighborhood">Bairro<input id="delivery-neighborhood" required autoComplete="address-level3" value={checkout.neighborhood} onChange={event => setCheckout(current => ({ ...current, neighborhood: event.target.value }))} placeholder="Seu bairro"/></label></div><label className="field-label" htmlFor="delivery-reference">Complemento ou ponto de referência <span>opcional</span><input id="delivery-reference" autoComplete="address-line2" maxLength={100} value={checkout.reference} onChange={event => setCheckout(current => ({ ...current, reference: event.target.value }))} placeholder="Casa, ap., perto de."/></label><a className="address-map-link" href="https://maps.google.com/?q=R.+Maranh%C3%A3o,+2241,+Centro,+Catanduva,+SP" target="_blank" rel="noreferrer"><MapPin size={15}/> Ver endereço da loja</a></div>}
        {checkout.orderType === 'pickup' && <div className="pickup-confirm"><MapPin size={17}/><span><b>Retirada no local</b><small>R. Maranhão, 2241 - Centro, Catanduva</small></span></div>}
        <label className="field-label allergy-field" htmlFor="allergy-note">Alergias ou restrições alimentares <span>opcional</span><textarea id="allergy-note" value={checkout.allergyNote} onChange={event => setCheckout(current => ({ ...current, allergyNote: event.target.value }))} maxLength={240} placeholder="Ex.: alergia a leite ou restrição a algum ingrediente" rows={2}/><small>Descreva e confirme diretamente com a loja se o preparo · seguro.</small></label>
        <fieldset className="checkout-section checkout-choice payment-choice"><legend>Como pretende pagar? <span>obrigatório</span></legend><div className="payment-list"><label className={`payment-option ${checkout.payment === 'pix' ? 'selected' : ''}`}><input type="radio" name="payment" required checked={checkout.payment === 'pix'} onChange={() => setCheckout(current => ({ ...current, payment: 'pix', needsChange: false }))}/><Smartphone size={18}/><span>Pix</span></label><label className={`payment-option ${checkout.payment === 'cash' ? 'selected' : ''}`}><input type="radio" name="payment" required checked={checkout.payment === 'cash'} onChange={() => setCheckout(current => ({ ...current, payment: 'cash' }))}/><Banknote size={18}/><span>Dinheiro</span></label><label className={`payment-option ${checkout.payment === 'card' ? 'selected' : ''}`}><input type="radio" name="payment" required checked={checkout.payment === 'card'} onChange={() => setCheckout(current => ({ ...current, payment: 'card', needsChange: false }))}/><CreditCard size={18}/><span>Cartão</span></label></div></fieldset>
        {checkout.payment === 'cash' && <div className="cash-change"><label className="change-toggle"><input type="checkbox" checked={checkout.needsChange} onChange={event => setCheckout(current => ({ ...current, needsChange: event.target.checked, changeFor: event.target.checked ? current.changeFor : '' }))}/><span className="checkmark"><Check size={13}/></span><span>Precisa de troco?</span></label>{checkout.needsChange && <label className="field-label" htmlFor="change-for">Troco para quanto?<div className="currency-input"><span>R$</span><input id="change-for" type="number" inputMode="decimal" min="0.01" step="0.01" required value={checkout.changeFor} onChange={event => setCheckout(current => ({ ...current, changeFor: event.target.value }))} placeholder="50,00"/></div></label>}</div>}
        <div className="checkout-summary"><span>Subtotal dos itens</span><b>{money(total)}</b>{checkout.orderType === 'delivery' && <><span>Taxa de entrega</span><b>{deliveryFee === null ? 'A confirmar' : money(deliveryFee)}</b>{deliveryFee !== null && <><span>Total previsto</span><b>{money(total + deliveryFee)}</b></>}</>}<small>{checkout.orderType === 'delivery' ? deliveryFee === null ? 'Ainda não há taxa cadastrada para este bairro. A loja confirma o valor no WhatsApp.' : 'A taxa cadastrada será confirmada pela loja no WhatsApp.' : checkout.orderType === 'pickup' ? 'Retirada no local, sem taxa de entrega.' : 'Escolha entrega ou retirada para ver as informações.'}</small></div>
        <button className="primary-button checkout submit-order" type="submit">Continuar pelo WhatsApp <MessageCircle size={18}/></button><p className="checkout-privacy">Seu pedido só será confirmado depois que você enviar a mensagem pelo WhatsApp.</p>
      </form>}
    </aside></div>}

    <section className="location-section" id="onde-encontrar" aria-labelledby="location-title">
      <div className="location-heading"><div><div className="intro-label"><span className="spark" aria-hidden="true" /> VISITE A GENTE</div><h2 id="location-title">Onde nos encontrar</h2><p>Seu lanche também pode ser retirado quentinho no balcão.</p></div><a className="route-button" href="https://www.google.com/maps/dir/?api=1&destination=R.%20Maranh%C3%A3o%2C%202241%2C%20Centro%2C%20Catanduva%2C%20SP%2C%2015800-020" target="_blank" rel="noreferrer"><MapPin size={18}/> Traçar rota <ArrowRight size={17}/></a></div>
      <div className="location-grid">
        <div className="location-details"><div className="location-address"><MapPin size={20}/><div><strong>Flavinho's Lanches</strong><p>{address}</p></div></div><div className="location-hours"><Clock3 size={20}/><div><strong>Funcionamento</strong><p>Quarta a domingo · 18h30 à meia-noite</p><small>Fechado às segundas e terças</small></div></div><div className="location-services"><span>Delivery</span><span>Retirada no local</span></div></div>
        <div className="map-frame"><iframe title="Mapa de localização do Flavinho's Lanches em Catanduva" src="https://maps.google.com/maps?q=R.%20Maranh%C3%A3o%2C%202241%2C%20Centro%2C%20Catanduva%2C%20SP%2C%2015800-020&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>
      </div>
    </section>

    <section className="reviews-section" aria-labelledby="reviews-title">
      <div className="reviews-heading"><div><div className="intro-label"><span className="spark" aria-hidden="true" /> QUEM JÁ PROVOU, CONTA</div><h2 id="reviews-title">Uma noite mais gostosa.</h2><p>Avaliações publicadas no Google Maps.</p></div><a className="google-rating" href="https://www.google.com/maps/place/Flavinho%27s+Lanches/@-21.148955,-48.978343,698m/data=!3m2!1e3!4b1!4m6!3m5!1s0x94bc1f045a212c03:0x23658c8f72c968aa!8m2!3d-21.148955!4d-48.978343!16s%2Fg%2F11rrw6tjdt" target="_blank" rel="noreferrer"><strong>4,8</strong><span aria-label="5 estrelas">★★★★★</span><small>123 avaliações no Google</small></a></div>
      <div className="reviews-window" aria-label="Avaliações dos clientes no Google Maps"><div className="reviews-track">
        <div className="reviews-group">{[
          { name: 'Sterfany Saif', quote: 'Todas as vezes que passava pelo local a noite, eu sentia o cheiro e ficava desejando ir lá provar, até um dia que fui! E não troco por nada os lanches deles por outro.', time: '6 dias atrás' },
          { name: 'Tamares Bento', quote: 'Excelente atendimento, tudo muito fresquinho e de boa qualidade, muito saboroso! Primeira vez que experimentamos e amamos.', time: '5 meses atrás' },
          { name: 'Gustavo Silva', quote: 'Simplesmente top, um lanche de qualidade, saboroso, muita qualidade tudo isso num lanche só, fora o atendimento que é nota mil.', time: '2 meses atrás' },
        ].map(review => <article className="review-card" key={review.name}><div className="review-top"><span className="google-mark">G</span><div><strong>{review.name}</strong><small>{review.time} · Google Maps</small></div><span className="review-stars" aria-label="5 estrelas">★★★★★</span></div><p>“{review.quote}”</p></article>)}</div>
        <div className="reviews-group" aria-hidden="true">{[
          { name: 'Sterfany Saif', quote: 'Todas as vezes que passava pelo local a noite, eu sentia o cheiro e ficava desejando ir lá provar, até um dia que fui! E não troco por nada os lanches deles por outro.', time: '6 dias atrás' },
          { name: 'Tamares Bento', quote: 'Excelente atendimento, tudo muito fresquinho e de boa qualidade, muito saboroso! Primeira vez que experimentamos e amamos.', time: '5 meses atrás' },
          { name: 'Gustavo Silva', quote: 'Simplesmente top, um lanche de qualidade, saboroso, muita qualidade tudo isso num lanche só, fora o atendimento que é nota mil.', time: '2 meses atrás' },
        ].map(review => <article className="review-card" key={review.name}><div className="review-top"><span className="google-mark">G</span><div><strong>{review.name}</strong><small>{review.time} · Google Maps</small></div><span className="review-stars" aria-label="5 estrelas">★★★★★</span></div><p>“{review.quote}”</p></article>)}</div>
      </div></div>
      <div className="reviews-actions"><a href="https://www.google.com/maps/place/Flavinho%27s+Lanches/@-21.148955,-48.978343,698m/data=!3m2!1e3!4b1!4m6!3m5!1s0x94bc1f045a212c03:0x23658c8f72c968aa!8m2!3d-21.148955!4d-48.978343!16s%2Fg%2F11rrw6tjdt" target="_blank" rel="noreferrer">Ler todas as avaliações <ArrowRight size={16}/></a><a href="https://www.google.com/maps/place/Flavinho%27s+Lanches/@-21.148955,-48.978343,698m/data=!3m2!1e3!4b1!4m6!3m5!1s0x94bc1f045a212c03:0x23658c8f72c968aa!8m2!3d-21.148955!4d-48.978343!16s%2Fg%2F11rrw6tjdt" target="_blank" rel="noreferrer">Deixar uma avaliação <ArrowRight size={16}/></a></div>
    </section>

    <footer className="site-footer">
      <div className="footer-main"><div className="footer-brand"><a className="brand" href="#inicio"><span className="brand-icon" aria-hidden="true">FL</span><span>FLAVINHO'S <b>LANCHES</b></span></a><p>Lanches caprichados, preparados na hora em Catanduva.</p><div className="footer-social"><a href={`https://api.whatsapp.com/send?phone=${whatsapp}`} target="_blank" rel="noreferrer" aria-label="Chamar no WhatsApp"><MessageCircle size={17}/> WhatsApp</a></div></div>
      <div className="footer-column"><strong>Explore</strong><a href="#cardapio">Cardápio</a><a href="#como-pedir">Como pedir</a><a href="#onde-encontrar">Onde nos encontrar</a></div>
      <div className="footer-column"><strong>Atendimento</strong><span>Quarta a domingo</span><span>18h30 à meia-noite</span><span>Segunda e terça: fechado</span></div>
      <div className="footer-column"><strong>Visite a casa</strong><span>{address}</span><a href="https://www.google.com/maps/dir/?api=1&destination=R.%20Maranh%C3%A3o%2C%202241%2C%20Centro%2C%20Catanduva%2C%20SP%2C%2015800-020" target="_blank" rel="noreferrer">Traçar rota <ArrowRight size={14}/></a></div></div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Flavinho's Lanches · Catanduva, SP</span><span>Delivery e retirada no local · Peça pelo WhatsApp</span><a href={`https://api.whatsapp.com/send?phone=${whatsapp}`} target="_blank" rel="noreferrer">(17) 99673-4368</a></div>
    </footer>
  </>
}

