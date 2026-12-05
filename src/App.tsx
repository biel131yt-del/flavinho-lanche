import { useEffect, useMemo, useState } from 'react'
import { ShoppingBag, MapPin, Clock3, Bike, Store, Plus, Minus, Trash2, X, ArrowRight, MessageCircle, Utensils } from 'lucide-react'

type CartLine = { id: string; name: string; price: number; quantity: number }
const whatsapp = '5517996734368'
const address = 'R. Maranh�o, 2241 - Centro, Catanduva - SP, 15800-020'

export default function App() {
  const [scrolled, setScrolled] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [cart, setCart] = useState<CartLine[]>([])
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 90)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function setQuantity(item: CartLine, next: number) {
    setCart(current => next <= 0 ? current.filter(row => row.id !== item.id) : current.map(row => row.id === item.id ? { ...row, quantity: next } : row))
  }
  function startOrder() {
    const message = cart.length
      ? `Ol�! Gostaria de pedir:\n${cart.map(item => `${item.quantity}x ${item.name} - R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}`).join('\n')}\nTotal dos itens: R$ ${total.toFixed(2).replace('.', ',')}\n\nPrefiro: `
      : 'Ol�! Gostaria de fazer um pedido. Prefiro: '
    window.open(`https://api.whatsapp.com/send?phone=${whatsapp}&text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return <>
    <header className={`topbar ${scrolled ? 'topbar-visible' : ''}`} aria-hidden={!scrolled}>
      <a className="brand" href="#inicio" tabIndex={scrolled ? 0 : -1} aria-label="Flavinho's Lanches, in�cio"><span className="brand-icon"><Utensils size={19}/></span><span>FLAVINHO'S <b>LANCHES</b></span></a>
      <a className="bar-address" href="https://maps.google.com/?q=R.+Maranh%C3%A3o,+2241,+Catanduva" target="_blank" rel="noreferrer" tabIndex={scrolled ? 0 : -1}><MapPin size={16}/><span>Catanduva, SP</span></a>
      <button className="cart-trigger" onClick={() => setCartOpen(true)} tabIndex={scrolled ? 0 : -1} aria-label={`Abrir sacola, ${count} itens`}><ShoppingBag size={19}/><span>Sacola</span><b>{count}</b></button>
    </header>

    <main id="inicio">
      <section className="hero" aria-labelledby="hero-title">
        <img className="hero-photo" src="/hero-flavinho.webp" alt="Fachada iluminada do Flavinho's Lanches em uma noite movimentada" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="hero-nav"><a className="hero-logo" href="#inicio"><span className="brand-icon"><Utensils size={20}/></span> FLAVINHO'S <b>LANCHES</b></a><span className="open-pill"><i/> ABERTO � NOITE</span></div>
        <div className="hero-copy">
          <div className="eyebrow"><span/> O SABOR QUE RE�NE</div>
          <h1 id="hero-title">A fome bateu?<br/><em>Deixa com a gente.</em></h1>
          <p>Lanches caprichados, preparados na hora e prontos para fazer sua noite mais gostosa.</p>
          <div className="hero-actions"><button className="primary-button" onClick={startOrder}>Pedir pelo WhatsApp <ArrowRight size={18}/></button><a className="secondary-button" href="#como-pedir">Conhe�a a casa</a></div>
          <div className="hero-notes"><span><Bike size={17}/> Delivery</span><span><Store size={17}/> Retirada no local</span></div>
        </div>
        <a className="hero-location" href="https://maps.google.com/?q=R.+Maranh%C3%A3o,+2241,+Centro,+Catanduva,+SP" target="_blank" rel="noreferrer"><MapPin size={16}/><span>R. Maranh�o, 2241<br/><small>Centro � Catanduva</small></span><ArrowRight size={16}/></a>
        <div className="hero-bottom"><span>FLAVINHO'S LANCHES � CATANDUVA</span><span>NOITE BOA COME�A AQUI <span className="sun-mark">?</span></span></div>
      </section>

      <section className="intro" id="como-pedir">
        <div className="intro-label"><span className="spark">?</span> FEITO NA HORA, FEITO PRA VOC�</div>
        <div className="intro-content"><h2>Uma pausa gostosa<br/>no meio da sua noite.</h2><div className="intro-side"><p>Re�na a fam�lia, chame os amigos ou aproveite seu momento. Escolha seus favoritos e pe�a sem complica��o.</p><button className="text-link" onClick={startOrder}>Chamar no WhatsApp <ArrowRight size={16}/></button></div></div>
        <div className="service-grid"><article><span className="service-icon"><Bike/></span><div><h3>Receba em casa</h3><p>Pe�a pelo WhatsApp e consulte a entrega para o seu endere�o.</p></div></article><article><span className="service-icon"><Store/></span><div><h3>Retire no local</h3><p>Fa�a seu pedido e venha buscar na nossa casa, no Centro.</p></div></article><article><span className="service-icon"><Clock3/></span><div><h3>� noite, do seu jeito</h3><p>Atendemos � noite de quarta a domingo, das 18h30 � meia-noite.</p></div></article></div>
      </section>
      <section className="menu-placeholder" aria-label="Pr�xima etapa do site"><span className="eyebrow"><span/> PR�XIMA ETAPA</span><h2>O card�pio vem a seguir.</h2><p>Em breve, seus favoritos estar�o reunidos aqui.</p></section>
    </main>

    {count > 0 && <button className="mobile-cart" onClick={() => setCartOpen(true)}><ShoppingBag size={19}/><span>Ver sacola � {count} {count === 1 ? 'item' : 'itens'}</span><strong>R$ {total.toFixed(2).replace('.', ',')}</strong></button>}
    {cartOpen && <div className="overlay" onMouseDown={event => { if (event.target === event.currentTarget) setCartOpen(false) }}><aside className="cart-panel" aria-label="Sua sacola"><div className="cart-head"><div><span className="eyebrow"><span/> SEU PEDIDO</span><h2>Sua sacola <small>({count})</small></h2></div><button className="close-button" onClick={() => setCartOpen(false)} aria-label="Fechar sacola"><X/></button></div>
      {cart.length ? <><div className="cart-empty-note"><ShoppingBag size={19}/><p>Seu pedido ser� finalizado pelo WhatsApp.</p></div><div className="cart-lines">{cart.map(item => <div className="cart-line" key={item.id}><div><b>{item.name}</b><span>R$ {item.price.toFixed(2).replace('.', ',')} cada</span></div><div className="quantity"><button onClick={() => setQuantity(item, item.quantity - 1)} aria-label="Diminuir"><Minus size={15}/></button><b>{item.quantity}</b><button onClick={() => setQuantity(item, item.quantity + 1)} aria-label="Aumentar"><Plus size={15}/></button><button className="remove" onClick={() => setQuantity(item, 0)} aria-label="Remover item"><Trash2 size={15}/></button></div></div>)}</div><div className="cart-total"><span>Total dos itens</span><b>R$ {total.toFixed(2).replace('.', ',')}</b></div><p className="cart-footnote">Entrega e forma de pagamento s�o combinadas no WhatsApp.</p><button className="primary-button checkout" onClick={startOrder}>Continuar pelo WhatsApp <MessageCircle size={18}/></button></> : <div className="empty-cart"><span><ShoppingBag size={28}/></span><h3>Sua sacola est� vazia</h3><p>Quando o card�pio estiver dispon�vel, voc� poder� adicionar um ou v�rios itens por aqui.</p><button className="secondary-button" onClick={() => setCartOpen(false)}>Voltar ao in�cio</button></div>}
    </aside></div>}
    <footer><a className="brand" href="#inicio"><span className="brand-icon"><Utensils size={18}/></span><span>FLAVINHO'S <b>LANCHES</b></span></a><span>Rua Maranh�o, 2241 � Catanduva, SP</span><a href={`https://api.whatsapp.com/send?phone=${whatsapp}`} target="_blank" rel="noreferrer">WhatsApp (17) 99673-4368</a></footer>
  </>
}

