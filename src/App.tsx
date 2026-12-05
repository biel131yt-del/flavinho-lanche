import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ShoppingBag, MapPin, Clock3, Bike, Store, Plus, Minus, Trash2, X, ArrowRight, MessageCircle, Utensils, Search, Check, ChevronLeft, Leaf, CreditCard, Banknote, Smartphone, SearchX } from 'lucide-react'
import { menuCategories, menuExtras, menuProducts, type MenuProduct } from './menu'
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
const address = 'R. Maranh�o, 2241 - Centro, Catanduva - SP, 15800-020'
const money = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
const blankCheckout: CheckoutData = { name: '', orderType: '', street: '', number: '', neighborhood: '', reference: '', payment: '', needsChange: false, changeFor: '', allergyNote: '' }
const safeFoodExtras = menuExtras.filter(extra => extra.id !== 'gelo-limao')

export default function App() {
  const [scrolled, setScrolled] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [cart, setCart] = useState<CartLine[]>([])
  const [cartReady, setCartReady] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string>('Todos')
  const [search, setSearch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<MenuProduct | null>(null)
  const [selectedExtras, setSelectedExtras] = useState<string[]>([])
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([])
  const [itemNote, setItemNote] = useState('')
  const [addedConfirmation, setAddedConfirmation] = useState(false)
  const [checkout, setCheckout] = useState<CheckoutData>(blankCheckout)
  const [whatsappOpened, setWhatsappOpened] = useState(false)

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = useMemo(() => cart.reduce((sum, item) => sum + (item.price + item.extras.reduce((extraSum, extra) => extraSum + extra.price, 0)) * item.quantity, 0), [cart])
  const deliveryFee = checkout.orderType === 'delivery' ? getDeliveryFee(checkout.neighborhood) : 0
  const isDialogOpen = cartOpen || selectedProduct !== null || addedConfirmation

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR')
    return menuProducts.filter(product => {
      const matchesCategory = activeCategory === 'Todos' || product.category === activeCategory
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
        setAddedConfirmation(false)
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

  function openProduct(product: MenuProduct) {
    setSelectedProduct(product)
    setSelectedExtras([])
    setRemovedIngredients([])
    setItemNote('')
  }

  function addSelectedProduct() {
    if (!selectedProduct) return
    const extras = safeFoodExtras.filter(extra => selectedExtras.includes(extra.id))
    const line: CartLine = {
      lineId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      productId: selectedProduct.id,
      name: selectedProduct.name,
      price: selectedProduct.price,
      quantity: 1,
      extras,
      removed: removedIngredients,
      note: itemNote.trim(),
    }
    setCart(current => [...current, line])
    setSelectedProduct(null)
    setAddedConfirmation(true)
    setWhatsappOpened(false)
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
    setAddedConfirmation(false)
    setSelectedProduct(null)
    setCartOpen(true)
    setCheckoutOpen(false)
  }

  function prepareCheckout() {
    setCartOpen(true)
    setCheckoutOpen(true)
  }

  function finishOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const addressLines = checkout.orderType === 'delivery'
      ? [`Endere�o: ${checkout.street.trim()}, ${checkout.number.trim()}`, checkout.neighborhood.trim() ? `Bairro: ${checkout.neighborhood.trim()}` : '', checkout.reference.trim() ? `Refer�ncia: ${checkout.reference.trim()}` : ''].filter(Boolean).join('\n')
      : `Retirada no local: ${address}`
    const paymentName = checkout.payment === 'pix' ? 'Pix' : checkout.payment === 'cash' ? 'Dinheiro' : 'Cart�o'
    const itemLines = cart.map(item => {
      const linePrice = item.price + item.extras.reduce((sum, extra) => sum + extra.price, 0)
      const details = [
        ...item.extras.map(extra => `+ ${extra.name} (${money(extra.price)})`),
        ...item.removed.map(name => `sem ${name}`),
        item.note ? `Obs.: ${item.note}` : '',
      ].filter(Boolean)
      return `${item.quantity}x ${item.name} - ${money(linePrice * item.quantity)}${details.length ? `\n   ${details.join(' � ')}` : ''}`
    }).join('\n')
    const changeLine = checkout.payment === 'cash' && checkout.needsChange ? `\nTroco para: ${money(Number(checkout.changeFor))}` : ''
    const deliveryLine = checkout.orderType === 'delivery' ? '\nTaxa de entrega: confirmar com a loja pelo WhatsApp' : ''
    const message = [
      `Ol�! Quero fazer um pedido na Flavinho's Lanches.`,
      `\nNome: ${checkout.name.trim()}`,
      `Tipo: ${checkout.orderType === 'delivery' ? 'Entrega' : 'Retirada no local'}`,
      addressLines,
      `Pagamento: ${paymentName}${changeLine}`,
      checkout.allergyNote.trim() ? `\nAlergias/restri��es informadas: ${checkout.allergyNote.trim()}\nAten��o: confirmar diretamente com a loja se o preparo � seguro.` : '',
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
      <a className="brand" href="#inicio" tabIndex={scrolled ? 0 : -1} aria-label="Flavinho's Lanches, in�cio"><span className="brand-icon"><Utensils size={19}/></span><span>FLAVINHO'S <b>LANCHES</b></span></a>
      <a className="bar-address" href="https://maps.google.com/?q=R.+Maranh%C3%A3o,+2241,+Catanduva" target="_blank" rel="noreferrer" tabIndex={scrolled ? 0 : -1}><MapPin size={16}/><span>Catanduva, SP</span></a>
      <button className="cart-trigger" onClick={openCart} tabIndex={scrolled ? 0 : -1} aria-label={`Abrir carrinho, ${itemCount} ${itemCount === 1 ? 'item' : 'itens'}`}><ShoppingBag size={19}/><span>Carrinho</span><b>{itemCount}</b></button>
    </header>

    <main id="inicio">
      <section className="hero" aria-labelledby="hero-title">
        <img className="hero-photo" src="/hero-flavinho.webp" alt="Fachada iluminada do Flavinho's Lanches em uma noite movimentada" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="hero-nav"><a className="hero-logo" href="#inicio"><span className="brand-icon"><Utensils size={20}/></span> FLAVINHO'S <b>LANCHES</b></a><span className="open-pill"><i/> ATENDIMENTO NOTURNO</span></div>
        <div className="hero-copy">
          <div className="eyebrow"><span/> O SABOR QUE RE�NE</div>
          <h1 id="hero-title">A fome bateu?<br/><em>Deixa com a gente.</em></h1>
          <p>Lanches caprichados, preparados na hora e prontos para fazer sua noite mais gostosa.</p>
          <div className="hero-actions"><button className="primary-button" onClick={goToMenu}>Escolher meu lanche <ArrowRight size={18}/></button><a className="secondary-button" href="#como-pedir">Conhe�a a casa</a></div>
          <div className="hero-notes"><span><Bike size={17}/> Delivery</span><span><Store size={17}/> Retirada no local</span></div>
        </div>
        <a className="hero-location" href="https://maps.google.com/?q=R.+Maranh%C3%A3o,+2241,+Centro,+Catanduva,+SP" target="_blank" rel="noreferrer"><MapPin size={16}/><span>R. Maranh�o, 2241<br/><small>Centro � Catanduva</small></span><ArrowRight size={16}/></a>
        <div className="hero-bottom"><span>FLAVINHO'S LANCHES � CATANDUVA</span><span>NOITE BOA COME�A AQUI <span className="sun-mark">?</span></span></div>
      </section>

      <section className="intro" id="como-pedir">
        <div className="intro-label"><span className="spark">?</span> FEITO NA HORA, FEITO PRA VOC�</div>
        <div className="intro-content"><h2>Uma pausa gostosa<br/>no meio da sua noite.</h2><div className="intro-side"><p>Re�na a fam�lia, chame os amigos ou aproveite seu momento. Escolha seus favoritos e pe�a sem complica��o.</p><button className="text-link" onClick={goToMenu}>Ver o card�pio <ArrowRight size={16}/></button></div></div>
        <div className="service-grid"><article><span className="service-icon"><Bike/></span><div><h3>Receba em casa</h3><p>Pe�a pelo WhatsApp e confirme a taxa para o seu endere�o.</p></div></article><article><span className="service-icon"><Store/></span><div><h3>Retire no local</h3><p>Fa�a seu pedido e venha buscar na nossa casa, no Centro.</p></div></article><article><span className="service-icon"><Clock3/></span><div><h3>� noite, do seu jeito</h3><p>Atendemos de quarta a domingo, das 18h30 � meia-noite.</p></div></article></div>
      </section>

      <section className="menu-section" id="cardapio" aria-labelledby="menu-title">
        <div className="menu-heading">
          <div><div className="intro-label"><span className="spark">?</span> ESCOLHA SEUS FAVORITOS</div><h2 id="menu-title">Card�pio</h2><p>Toque em um lanche para ver os detalhes e personalizar seu pedido.</p></div>
          <label className="menu-search"><Search size={18}/><span className="sr-only">Buscar no card�pio</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Buscar um lanche" /></label>
        </div>
        <div className="category-scroll" role="group" aria-label="Filtrar card�pio por categoria">
          {['Todos', ...menuCategories].map(category => <button key={category} className={`category-chip ${activeCategory === category ? 'active' : ''}`} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}>{category}</button>)}
        </div>
        <div className="menu-result-line"><span>{filteredProducts.length} {filteredProducts.length === 1 ? 'op��o' : 'op��es'}</span><span>Pre�os em reais</span></div>
        {filteredProducts.length ? <div className="product-grid">{filteredProducts.map(product => <article className="product-card" key={product.id}>
          <div className="product-card-top"><span className="product-category">{product.tag ?? product.category}</span><span className="product-symbol"><Utensils size={17}/></span></div>
          <h3>{product.name}</h3>
          {product.description ? <p>{product.description}</p> : <p className="product-description-empty">Preparado na hora. Adicione ao pedido e escolha os adicionais.</p>}
          <div className="product-card-bottom"><strong>{money(product.price)}</strong><button onClick={() => openProduct(product)} aria-label={`Personalizar ${product.name}`}>Personalizar <Plus size={16}/></button></div>
        </article>)}</div> : <div className="no-results"><SearchX size={25}/><h3>N�o encontramos esse lanche</h3><p>Tente outro nome ou escolha uma categoria diferente.</p><button className="text-link" onClick={() => { setSearch(''); setActiveCategory('Todos') }}>Limpar busca</button></div>}
        <p className="menu-note">Os adicionais s�o opcionais. A taxa de entrega � confirmada pelo WhatsApp conforme o endere�o.</p>
      </section>

      <section className="order-how" aria-labelledby="order-how-title"><div className="order-how-copy"><div className="intro-label"><span className="spark">?</span> PEDIR � F�CIL</div><h2 id="order-how-title">Do seu jeito,<br/>sem complica��o.</h2></div><ol><li><span>01</span><div><b>Escolha o lanche</b><p>Veja ingredientes e adicione extras se quiser.</p></div></li><li><span>02</span><div><b>Revise o carrinho</b><p>Escolha entrega ou retirada e informe o pagamento.</p></div></li><li><span>03</span><div><b>Confirme pelo WhatsApp</b><p>A loja combina a taxa de entrega e confirma seu pedido.</p></div></li></ol></section>
    </main>

    {itemCount > 0 && <button className="mobile-cart" onClick={openCart}><ShoppingBag size={19}/><span>Ver carrinho � {itemCount} {itemCount === 1 ? 'item' : 'itens'}</span><strong>{money(total)}</strong></button>}

    {selectedProduct && <div className="overlay detail-overlay" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedProduct(null) }}><section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title">
      <div className="detail-head"><div><span className="eyebrow"><span/> PERSONALIZE SEU PEDIDO</span><h2 id="product-dialog-title">{selectedProduct.name}</h2></div><button className="close-button" onClick={() => setSelectedProduct(null)} aria-label="Fechar detalhes"><X/></button></div>
      {selectedProduct.description && <p className="detail-description">{selectedProduct.description}</p>}
      <div className="detail-price-row"><span>Valor do lanche</span><strong>{money(selectedProduct.price)}</strong></div>
      {selectedProduct.ingredients && selectedProduct.ingredients.length > 0 && <fieldset className="detail-fieldset"><legend><Leaf size={16}/> Quer retirar algum ingrediente?</legend><p>Marque apenas o que voc� prefere sem.</p><div className="remove-ingredients">{[...new Set(selectedProduct.ingredients)].map(ingredient => <label className={`remove-option ${removedIngredients.includes(ingredient) ? 'selected' : ''}`} key={ingredient}><input type="checkbox" checked={removedIngredients.includes(ingredient)} onChange={() => toggleRemoved(ingredient)}/><span>{removedIngredients.includes(ingredient) ? `Sem ${ingredient.toLocaleLowerCase('pt-BR')}` : ingredient}</span></label>)}</div></fieldset>}
      <fieldset className="detail-fieldset extras-fieldset"><legend><Plus size={16}/> Quer adicionar algo?</legend><p>Adicionais opcionais, cobrados � parte.</p><div className="extras-list">{safeFoodExtras.map(extra => <label className="extra-option" key={extra.id}><span className="extra-option-name"><input type="checkbox" checked={selectedExtras.includes(extra.id)} onChange={() => toggleExtra(extra.id)}/><span className="checkmark"><Check size={13}/></span>{extra.name}</span><strong>+ {money(extra.price)}</strong></label>)}</div></fieldset>
      <label className="field-label item-note-label">Observa��o deste lanche <span>opcional</span><textarea value={itemNote} onChange={event => setItemNote(event.target.value)} maxLength={180} placeholder="Ex.: cortar ao meio" rows={2}/></label>
      <button className="primary-button add-to-cart" onClick={addSelectedProduct}>Adicionar ao carrinho <span>{money(selectedProduct.price + safeFoodExtras.filter(extra => selectedExtras.includes(extra.id)).reduce((sum, extra) => sum + extra.price, 0))}</span><Plus size={18}/></button>
    </section></div>}

    {addedConfirmation && <div className="overlay confirmation-overlay" onMouseDown={event => { if (event.target === event.currentTarget) setAddedConfirmation(false) }}><section className="added-modal" role="alertdialog" aria-modal="true" aria-labelledby="added-title" aria-live="polite"><span className="added-check"><Check size={25}/></span><div className="eyebrow"><span/> ADICIONADO AO CARRINHO</div><h2 id="added-title">Pronto! O que deseja fazer?</h2><p>{itemCount} {itemCount === 1 ? 'item no carrinho' : 'itens no carrinho'} � {money(total)}</p><button className="primary-button" onClick={openCart}>Finalizar compra <ArrowRight size={17}/></button><button className="continue-button" onClick={() => setAddedConfirmation(false)}>Continuar comprando</button></section></div>}

    {cartOpen && <div className="overlay cart-overlay" onMouseDown={event => { if (event.target === event.currentTarget) { setCartOpen(false); setCheckoutOpen(false) } }}><aside className="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <div className="cart-head"><div>{checkoutOpen && <button className="back-link" onClick={() => { setCheckoutOpen(false); setWhatsappOpened(false) }}><ChevronLeft size={16}/> Voltar ao carrinho</button>}<span className="eyebrow"><span/> {checkoutOpen ? 'QUASE L�' : 'SEU PEDIDO'}</span><h2 id="cart-title">{checkoutOpen ? 'Finalizar compra' : 'Carrinho'} <small>({itemCount})</small></h2></div><button className="close-button" onClick={() => { setCartOpen(false); setCheckoutOpen(false) }} aria-label="Fechar carrinho"><X/></button></div>
      {!checkoutOpen ? <>
        {cart.length ? <><div className="cart-empty-note"><ShoppingBag size={19}/><p>Confira os itens e quantidades antes de continuar.</p></div><div className="cart-lines">{cart.map(item => {
          const lineTotal = item.price + item.extras.reduce((sum, extra) => sum + extra.price, 0)
          return <div className="cart-line" key={item.lineId}><div className="cart-line-description"><b>{item.name}</b><span>{money(lineTotal)} cada</span>{item.extras.length > 0 && <small>+ {item.extras.map(extra => extra.name).join(', ')}</small>}{item.removed.length > 0 && <small>Sem {item.removed.map(name => name.toLocaleLowerCase('pt-BR')).join(', ')}</small>}{item.note && <small>Obs.: {item.note}</small>}</div><div className="quantity"><button onClick={() => setQuantity(item.lineId, item.quantity - 1)} aria-label={`Diminuir ${item.name}`}><Minus size={15}/></button><b>{item.quantity}</b><button onClick={() => setQuantity(item.lineId, item.quantity + 1)} aria-label={`Aumentar ${item.name}`}><Plus size={15}/></button><button className="remove" onClick={() => setQuantity(item.lineId, 0)} aria-label={`Remover ${item.name}`}><Trash2 size={15}/></button></div></div>
        })}</div><div className="cart-total"><span>Subtotal dos itens</span><b>{money(total)}</b></div><p className="cart-footnote">{checkout.orderType === 'delivery' ? 'A taxa de entrega ser� confirmada pelo WhatsApp.' : 'A entrega, se escolhida, � combinada no WhatsApp.'}</p><button className="primary-button checkout" onClick={prepareCheckout}>Finalizar compra <ArrowRight size={18}/></button><button className="continue-shopping" onClick={() => { setCartOpen(false); goToMenu() }}>Continuar comprando</button></> : <div className="empty-cart"><span><ShoppingBag size={28}/></span><h3>Seu carrinho est� vazio</h3><p>Volte ao card�pio e escolha seus lanches.</p><button className="secondary-button" onClick={() => { setCartOpen(false); setCheckoutOpen(false); goToMenu() }}>Ver card�pio</button></div>}
      </> : <form className="checkout-form" onSubmit={finishOrder}>
        {whatsappOpened && <div className="whatsapp-opened" role="status"><MessageCircle size={18}/><span>O WhatsApp foi aberto. Envie a mensagem para confirmar seu pedido.</span></div>}
        <div className="checkout-section"><label className="field-label" htmlFor="customer-name">Seu nome <span>obrigat�rio</span></label><input id="customer-name" name="name" required autoComplete="name" maxLength={80} value={checkout.name} onChange={event => setCheckout(current => ({ ...current, name: event.target.value }))} placeholder="Como podemos chamar voc�?"/></div>
        <fieldset className="checkout-section checkout-choice"><legend>Como quer receber? <span>obrigat�rio</span></legend><div className="choice-cards"><label className={`choice-card ${checkout.orderType === 'delivery' ? 'selected' : ''}`}><input type="radio" name="orderType" required checked={checkout.orderType === 'delivery'} onChange={() => setCheckout(current => ({ ...current, orderType: 'delivery' }))}/><Bike size={19}/><span><b>Entrega</b><small>Receba no seu endere�o</small></span></label><label className={`choice-card ${checkout.orderType === 'pickup' ? 'selected' : ''}`}><input type="radio" name="orderType" required checked={checkout.orderType === 'pickup'} onChange={() => setCheckout(current => ({ ...current, orderType: 'pickup' }))}/><Store size={19}/><span><b>Retirada</b><small>Rua Maranh�o, 2241</small></span></label></div></fieldset>
        {checkout.orderType === 'delivery' && <div className="checkout-section address-fields"><p className="section-caption">Onde entregamos?</p><label className="field-label" htmlFor="delivery-street">Rua ou avenida</label><input id="delivery-street" required autoComplete="address-line1" value={checkout.street} onChange={event => setCheckout(current => ({ ...current, street: event.target.value }))} placeholder="Nome da rua"/><div className="address-row"><label className="field-label" htmlFor="delivery-number">N�mero<input id="delivery-number" required inputMode="numeric" value={checkout.number} onChange={event => setCheckout(current => ({ ...current, number: event.target.value }))} placeholder="N�"/></label><label className="field-label" htmlFor="delivery-neighborhood">Bairro<input id="delivery-neighborhood" required autoComplete="address-level3" value={checkout.neighborhood} onChange={event => setCheckout(current => ({ ...current, neighborhood: event.target.value }))} placeholder="Seu bairro"/></label></div><label className="field-label" htmlFor="delivery-reference">Complemento ou ponto de refer�ncia <span>opcional</span><input id="delivery-reference" autoComplete="address-line2" maxLength={100} value={checkout.reference} onChange={event => setCheckout(current => ({ ...current, reference: event.target.value }))} placeholder="Casa, ap., perto de."/></label><a className="address-map-link" href="https://maps.google.com/?q=R.+Maranh%C3%A3o,+2241,+Centro,+Catanduva,+SP" target="_blank" rel="noreferrer"><MapPin size={15}/> Ver endere�o da loja</a></div>}
        {checkout.orderType === 'pickup' && <div className="pickup-confirm"><MapPin size={17}/><span><b>Retirada no local</b><small>R. Maranh�o, 2241 - Centro, Catanduva</small></span></div>}
        <label className="field-label allergy-field" htmlFor="allergy-note">Alergias ou restri��es alimentares <span>opcional</span><textarea id="allergy-note" value={checkout.allergyNote} onChange={event => setCheckout(current => ({ ...current, allergyNote: event.target.value }))} maxLength={240} placeholder="Ex.: alergia a leite ou restri��o a algum ingrediente" rows={2}/><small>Descreva e confirme diretamente com a loja se o preparo � seguro.</small></label>
        <fieldset className="checkout-section checkout-choice payment-choice"><legend>Como pretende pagar? <span>obrigat�rio</span></legend><div className="payment-list"><label className={`payment-option ${checkout.payment === 'pix' ? 'selected' : ''}`}><input type="radio" name="payment" required checked={checkout.payment === 'pix'} onChange={() => setCheckout(current => ({ ...current, payment: 'pix', needsChange: false }))}/><Smartphone size={18}/><span>Pix</span></label><label className={`payment-option ${checkout.payment === 'cash' ? 'selected' : ''}`}><input type="radio" name="payment" required checked={checkout.payment === 'cash'} onChange={() => setCheckout(current => ({ ...current, payment: 'cash' }))}/><Banknote size={18}/><span>Dinheiro</span></label><label className={`payment-option ${checkout.payment === 'card' ? 'selected' : ''}`}><input type="radio" name="payment" required checked={checkout.payment === 'card'} onChange={() => setCheckout(current => ({ ...current, payment: 'card', needsChange: false }))}/><CreditCard size={18}/><span>Cart�o</span></label></div></fieldset>
        {checkout.payment === 'cash' && <div className="cash-change"><label className="change-toggle"><input type="checkbox" checked={checkout.needsChange} onChange={event => setCheckout(current => ({ ...current, needsChange: event.target.checked, changeFor: event.target.checked ? current.changeFor : '' }))}/><span className="checkmark"><Check size={13}/></span><span>Precisa de troco?</span></label>{checkout.needsChange && <label className="field-label" htmlFor="change-for">Troco para quanto?<div className="currency-input"><span>R$</span><input id="change-for" type="number" inputMode="decimal" min="0.01" step="0.01" required value={checkout.changeFor} onChange={event => setCheckout(current => ({ ...current, changeFor: event.target.value }))} placeholder="50,00"/></div></label>}</div>}
        <div className="checkout-summary"><span>Subtotal dos itens</span><b>{money(total)}</b>{checkout.orderType === 'delivery' && <><span>Taxa de entrega</span><b>{deliveryFee === null ? 'A confirmar' : money(deliveryFee)}</b>{deliveryFee !== null && <><span>Total previsto</span><b>{money(total + deliveryFee)}</b></>}</>}<small>{checkout.orderType === 'delivery' ? deliveryFee === null ? 'Ainda n�o h� taxa cadastrada para este bairro. A loja confirma o valor no WhatsApp.' : 'A taxa cadastrada ser� confirmada pela loja no WhatsApp.' : checkout.orderType === 'pickup' ? 'Retirada no local, sem taxa de entrega.' : 'Escolha entrega ou retirada para ver as informa��es.'}</small></div>
        <button className="primary-button checkout submit-order" type="submit">Continuar pelo WhatsApp <MessageCircle size={18}/></button><p className="checkout-privacy">Seu pedido s� ser� confirmado depois que voc� enviar a mensagem pelo WhatsApp.</p>
      </form>}
    </aside></div>}

    <footer><a className="brand" href="#inicio"><span className="brand-icon"><Utensils size={18}/></span><span>FLAVINHO'S <b>LANCHES</b></span></a><span>Rua Maranh�o, 2241 � Catanduva, SP</span><a href={`https://api.whatsapp.com/send?phone=${whatsapp}`} target="_blank" rel="noreferrer">WhatsApp (17) 99673-4368</a></footer>
  </>
}

