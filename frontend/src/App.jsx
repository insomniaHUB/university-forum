import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Routes, Route, NavLink, Link, useNavigate, useLocation, useParams } from 'react-router-dom'
import {
  Search, Home, Compass, Bell, UserRound, Plus, MessageCircle, ArrowUpRight,
  GraduationCap, BookOpen, Users, BriefcaseBusiness, Menu, X, LogIn, LogOut,
  ChevronLeft, ChevronRight, ImagePlus, Send, Trash2, Pencil, Clock3, Hash,
  Sparkles, ShieldCheck, Settings, CheckCheck, CircleHelp
} from 'lucide-react'
import { api, getToken, saveSession, clearSession, imageUrl } from './api'

const AuthContext = createContext(null)
const useAuth = () => useContext(AuthContext)
const categoryIcons = [BookOpen, Users, BriefcaseBusiness, CircleHelp]
const categoryColors = ['violet', 'blue', 'orange', 'green']

function App() {
  const [user, setUser] = useState(null)
  const [booting, setBooting] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const navigate = useNavigate()
  const location = useLocation()

  const refreshUnread = async () => {
    if (!getToken()) { setUnread(0); return }
    try { const data = await api.unreadCount(); setUnread(data.count || 0) } catch { setUnread(0) }
  }
  useEffect(() => {
    let alive = true
    if (getToken()) api.me().then(u => { if (alive) setUser(u) }).catch(() => { clearSession(); if (alive) setUser(null) })
      .finally(() => alive && setBooting(false))
    else setBooting(false)
    return () => { alive = false }
  }, [])
  useEffect(() => { refreshUnread() }, [user])
  useEffect(() => {
    const onExpired = () => { setUser(null); setUnread(0); navigate('/login') }
    window.addEventListener('session-expired', onExpired)
    return () => window.removeEventListener('session-expired', onExpired)
  }, [navigate])
  useEffect(() => { setMobileOpen(false) }, [location.pathname])
  const auth = useMemo(() => ({
    user, setUser, unread, refreshUnread,
    logout: () => { clearSession(); setUser(null); setUnread(0); navigate('/') }
  }), [user, unread, navigate])
  if (booting) return <div className="boot"><div className="brand-mark"><GraduationCap /></div><span>Загружаем UniSpace…</span></div>

  return <AuthContext.Provider value={auth}>
    <div className="app-shell">
      <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Меню">{mobileOpen ? <X/> : <Menu/>}</button>
      {mobileOpen && <div className="mobile-scrim" onClick={() => setMobileOpen(false)} />}
      <Sidebar mobileOpen={mobileOpen}/>
      <div className="main-shell">
        <Topbar />
        <main className="page-wrap">
          <Routes>
            <Route path="/" element={<HomePage/>}/>
            <Route path="/category/:id" element={<CategoryPage/>}/>
            <Route path="/topic/:id" element={<TopicPage/>}/>
            <Route path="/create" element={<TopicEditor/>}/>
            <Route path="/edit/:id" element={<TopicEditor edit/>}/>
            <Route path="/login" element={<AuthPage/>}/>
            <Route path="/register" element={<AuthPage register/>}/>
            <Route path="/profile" element={<ProfilePage/>}/>
            <Route path="/notifications" element={<NotificationsPage/>}/>
            <Route path="*" element={<NotFound/>}/>
          </Routes>
        </main>
        <footer className="footer"><span>© 2026 UniSpace</span><span>Место, где студенты помогают друг другу</span></footer>
      </div>
    </div>
  </AuthContext.Provider>
}

function Sidebar({ mobileOpen }) {
  const { user, logout, unread } = useAuth()
  return <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
    <Link to="/" className="brand"><span className="brand-mark"><GraduationCap size={23}/></span><span>uni<span className="brand-accent">space</span><small>СТУДЕНЧЕСКОЕ СООБЩЕСТВО</small></span></Link>
    <div className="side-label">МЕНЮ</div>
    <nav className="side-nav">
      <NavLink to="/" end><Home/><span>Главная</span></NavLink>
      <NavLink to="/#categories"><Compass/><span>Категории</span></NavLink>
      <NavLink to="/notifications"><Bell/><span>Уведомления</span>{unread > 0 && <b className="nav-count">{unread}</b>}</NavLink>
      {user && <NavLink to="/profile"><UserRound/><span>Мой профиль</span></NavLink>}
    </nav>
    <div className="side-divider"/>
    <div className="side-label">СООБЩЕСТВО</div>
    <div className="community-note"><div className="community-icon"><Sparkles size={17}/></div><b>Учимся вместе</b><p>Задавай вопросы, делись опытом и находи единомышленников.</p></div>
    <div className="sidebar-bottom">
      {user ? <><div className="mini-user"><Avatar name={user.name}/><span><b>{user.name}</b><small>{user.role === 'teacher' ? 'Преподаватель' : 'Студент'}</small></span></div><button className="side-logout" onClick={logout}><LogOut size={17}/> Выйти</button></> :
        <Link className="side-login" to="/login"><LogIn size={17}/> Войти в аккаунт</Link>}
    </div>
  </aside>
}

function Topbar() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const { user, unread } = useAuth()
  const submit = e => { e.preventDefault(); navigate(`/?q=${encodeURIComponent(query.trim())}`) }
  return <header className="topbar">
    <form className="searchbox" onSubmit={submit}><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Поиск по темам и обсуждениям…"/><kbd>Enter</kbd></form>
    <div className="top-actions">
      <Link to="/notifications" className="icon-button notification-button" aria-label="Уведомления"><Bell size={19}/>{unread > 0 && <i/>}</Link>
      {user ? <Link to="/profile" className="top-profile"><Avatar name={user.name}/><span>{user.name.split(' ')[0]}</span></Link> :
        <div className="top-auth"><Link to="/login">Войти</Link><Link to="/register" className="button button-small">Регистрация</Link></div>}
    </div>
  </header>
}

function Avatar({ name = 'Студент', size = 'normal' }) {
  const initials = name.split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase()
  return <span className={`avatar avatar-${size}`}>{initials}</span>
}
function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
}
function ErrorMessage({ error }) { return error ? <div className="error-box">{error.split('\n').map((x,i)=><div key={i}>{x}</div>)}</div> : null }
function Loading() { return <div className="loading"><span className="spinner"/>Загружаем данные…</div> }
function Empty({ title, text }) { return <div className="empty-state"><div className="empty-icon"><MessageCircle/></div><b>{title}</b><p>{text}</p></div> }
function formatDate(value) { return new Date(value).toLocaleString('ru-RU', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }) }
function getExcerpt(text, max=180) { return text?.length > max ? text.slice(0,max).trim()+'…' : text }

function HomePage() {
  const [categories,setCategories] = useState([])
  const [feed,setFeed] = useState({items:[],total:0,page:1,limit:8})
  const [loading,setLoading] = useState(true)
  const [error,setError] = useState('')
  const [page,setPage] = useState(1)
  const location = useLocation()
  const q = new URLSearchParams(location.search).get('q') || ''
  const { user } = useAuth()
  useEffect(()=>{ api.categories().then(setCategories).catch(e=>setError(e.message)) },[])
  useEffect(()=>{
    setLoading(true)
    api.topics({q, page, limit:8}).then(setFeed).catch(e=>setError(e.message)).finally(()=>setLoading(false))
  },[q,page])
  return <>
    <section className="hero">
      <div className="hero-copy"><div className="hero-kicker"><span className="live-dot"/> ТВОЁ СТУДЕНЧЕСКОЕ ПРОСТРАНСТВО</div>
        <h1>Идеи становятся<br/><em>больше вместе.</em></h1>
        <p>Обсуждай учёбу, делись материалами и находи ответы на вопросы вместе с университетским сообществом.</p>
        <div className="hero-actions"><Link to={user?'/create':'/register'} className="button"><Plus size={18}/> Создать обсуждение</Link><a href="#categories" className="text-link">Исследовать форум <ArrowUpRight size={16}/></a></div>
      </div>
      <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-orb"><GraduationCap size={74}/></div><span className="float-card float-card-one"><MessageCircle size={16}/> Обсуждай</span><span className="float-card float-card-two"><BookOpen size={16}/> Изучай</span><span className="float-card float-card-three"><Users size={16}/> Находи своих</span></div>
      <div className="hero-bottom"><span><b>01</b> Вопросы и ответы</span><span><b>02</b> Обмен знаниями</span><span><b>03</b> Сильное сообщество</span></div>
    </section>
    <section id="categories" className="section-block">
      <div className="section-title-row"><div><div className="eyebrow">НАВИГАЦИЯ</div><h2>Исследуй категории</h2><p>Выбери направление и присоединяйся к обсуждению</p></div><span className="section-count">{categories.length} раздела</span></div>
      {error && <ErrorMessage error={error}/>}
      <div className="category-grid">{categories.map((c,i)=>{const Icon=categoryIcons[i%4];return <Link to={`/category/${c.id}`} className="category-card" key={c.id}><div className={`category-icon ${categoryColors[i%4]}`}><Icon size={22}/></div><div className="category-arrow"><ArrowUpRight size={17}/></div><h3>{c.name}</h3><p>{c.description}</p><span className="category-open">Перейти в раздел <ChevronRight size={15}/></span></Link>})}</div>
    </section>
    <section className="section-block feed-section">
      <div className="section-title-row"><div><div className="eyebrow">{q?'РЕЗУЛЬТАТЫ ПОИСКА':'БУДЬ В КУРСЕ'}</div><h2>{q?`Поиск: «${q}»`:'Последние обсуждения'}</h2><p>{q?'Найденные темы сообщества':'Самое свежее из жизни UniSpace'}</p></div><Link to="/create" className="button button-outline"><Plus size={17}/> Новая тема</Link></div>
      {loading ? <Loading/> : feed.items.length ? <><div className="topic-list">{feed.items.map(t=><TopicCard topic={t} key={t.id}/>)}</div><Pagination page={page} total={feed.total} limit={feed.limit} onChange={setPage}/></> : <Empty title="Пока здесь тихо" text="Создай первую тему или попробуй изменить поисковый запрос."/>}
    </section>
  </>
}

function TopicCard({ topic }) {
  return <article className="topic-card"><div className="topic-card-main"><div className="topic-meta"><span className="topic-category"><Hash size={13}/>{topic.category?.name || 'Общее'}</span><span><Clock3 size={13}/>{formatDate(topic.createdAt)}</span></div><Link to={`/topic/${topic.id}`} className="topic-title">{topic.title}</Link><p className="topic-excerpt">{getExcerpt(topic.content)}</p><div className="topic-card-footer"><span className="author-line"><Avatar name={topic.author?.name} size="small"/><b>{topic.author?.name}</b>{topic.author?.role==='teacher' && <ShieldCheck size={14} className="teacher-icon"/>}</span><Link to={`/topic/${topic.id}`} className="comment-link"><MessageCircle size={15}/> Открыть обсуждение <ArrowUpRight size={14}/></Link></div></div>{topic.imageUrl && <Link to={`/topic/${topic.id}`} className="topic-thumb"><img src={imageUrl(topic.imageUrl)} alt="Иллюстрация к теме"/></Link>}</article>
}
function Pagination({page,total,limit,onChange}) {
  const pages=Math.ceil(total/limit)
  if(pages<=1)return null
  return <div className="pagination"><button disabled={page===1} onClick={()=>onChange(page-1)}><ChevronLeft/></button><span>Страница <b>{page}</b> из {pages}</span><button disabled={page===pages} onClick={()=>onChange(page+1)}><ChevronRight/></button></div>
}

function CategoryPage() {
  const {id}=useParams(), [category,setCategory]=useState(null), [feed,setFeed]=useState({items:[],total:0,limit:10}), [page,setPage]=useState(1), [loading,setLoading]=useState(true), [error,setError]=useState('')
  useEffect(()=>{api.categories().then(list=>setCategory(list.find(c=>c.id===id)||null)).catch(e=>setError(e.message))},[id])
  useEffect(()=>{setLoading(true);api.topics({categoryId:id,page,limit:10}).then(setFeed).catch(e=>setError(e.message)).finally(()=>setLoading(false))},[id,page])
  return <><PageHeading eyebrow="РАЗДЕЛ ФОРУМА" title={category?.name||'Категория'} description={category?.description||'Обсуждения и вопросы студентов'} action={<Link to="/create" className="button"><Plus size={17}/> Создать тему</Link>}/>
    <div className="back-link"><Link to="/"><ChevronLeft size={16}/> Все категории</Link></div><ErrorMessage error={error}/>
    {loading?<Loading/>:feed.items.length?<><div className="topic-list">{feed.items.map(t=><TopicCard topic={t} key={t.id}/>)}</div><Pagination page={page} total={feed.total} limit={feed.limit} onChange={setPage}/></>:<Empty title="В этом разделе пока нет тем" text="Будь первым, кто начнёт обсуждение!"/>}
  </>
}

function TopicPage() {
  const {id}=useParams(), {user}=useAuth(), navigate=useNavigate()
  const [topic,setTopic]=useState(null),[comments,setComments]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[content,setContent]=useState(''),[image,setImage]=useState(null),[sending,setSending]=useState(false)
  const load=()=>Promise.all([api.topic(id),api.comments(id)]).then(([t,c])=>{setTopic(t);setComments(c)}).catch(e=>setError(e.message)).finally(()=>setLoading(false))
  useEffect(()=>{load()},[id])
  const canDelete=topic&&user&&(user.id===topic.author?.id||user.role==='teacher')
  const canEdit=topic&&user&&user.id===topic.author?.id
  const remove=async()=>{if(!confirm('Удалить эту тему вместе с комментариями?'))return;try{await api.deleteTopic(id);navigate('/')}catch(e){setError(e.message)}}
  const submit=async e=>{e.preventDefault();if(!user){navigate('/login');return}if(!content.trim())return;setSending(true);setError('');try{const fd=new FormData();fd.append('content',content);if(image)fd.append('image',image);await api.createComment(id,fd);setContent('');setImage(null);await load()}catch(e){setError(e.message)}finally{setSending(false)}}
  if(loading)return <Loading/>
  if(!topic)return <><ErrorMessage error={error}/><Empty title="Тема не найдена" text="Возможно, она была удалена."/></></>
  return <div className="topic-detail-wrap"><div className="back-link"><Link to={topic.category?`/category/${topic.category.id}`:'/'}><ChevronLeft size={16}/> Назад к обсуждениям</Link></div>
    <article className="detail-card"><div className="detail-meta"><span className="topic-category"><Hash size={13}/>{topic.category?.name}</span><span><Clock3 size={13}/>{formatDate(topic.createdAt)}</span></div><h1>{topic.title}</h1><div className="detail-author"><Avatar name={topic.author?.name}/><div><b>{topic.author?.name}</b><small>{topic.author?.role==='teacher'?'Преподаватель':'Студент'} · {formatDate(topic.createdAt)}</small></div><div className="detail-tools">{canEdit&&<button className="icon-button" title="Редактировать" onClick={()=>navigate(`/edit/${id}`)}><Pencil size={17}/></button>}{canDelete&&<button className="icon-button danger-icon" title="Удалить" onClick={remove}><Trash2 size={17}/></button>}</div></div><div className="detail-content">{topic.content}</div>{topic.imageUrl&&<img className="detail-image" src={imageUrl(topic.imageUrl)} alt="Изображение к теме"/>}</article>
    <section className="comments-section"><div className="comments-heading"><div><div className="eyebrow">ОБСУЖДЕНИЕ</div><h2>Комментарии <span>{comments.length}</span></h2></div></div>
      <ErrorMessage error={error}/>
      {comments.length? <div className="comments-list">{comments.map(c=><CommentItem key={c.id} comment={c} onChanged={load}/>)}</div>:<Empty title="Комментариев пока нет" text="Здесь может начаться интересный разговор."/>}
      <form className="comment-form" onSubmit={submit}><div className="comment-form-title"><Avatar name={user?.name||'Гость'}/><div><b>{user?'Твой ответ':'Присоединяйся к разговору'}</b><small>{user?'Поделись мыслями с сообществом':'Войди, чтобы оставить комментарий'}</small></div></div><textarea value={content} onChange={e=>setContent(e.target.value)} placeholder={user?'Напиши комментарий…':'Сначала войди в аккаунт'} disabled={!user}/><div className="form-bottom"><label className="attach-button"><ImagePlus size={17}/> {image?image.name:'Прикрепить изображение'}<input type="file" accept="image/png,image/jpeg" onChange={e=>setImage(e.target.files[0]||null)} hidden/></label><button className="button" disabled={!user||!content.trim()||sending}>{sending?'Отправка…':'Отправить'} <Send size={16}/></button></div></form>
    </section>
  </div>
}

function CommentItem({comment,onChanged}) {
  const {user}=useAuth(),[editing,setEditing]=useState(false),[value,setValue]=useState(comment.content),[error,setError]=useState('')
  const own=user?.id===comment.author?.id, canDelete=own||user?.role==='teacher'
  const save=async()=>{try{await api.updateComment(comment.id,value);setEditing(false);onChanged()}catch(e){setError(e.message)}}
  const remove=async()=>{if(!confirm('Удалить комментарий?'))return;try{await api.deleteComment(comment.id);onChanged()}catch(e){setError(e.message)}}
  return <article className="comment-item"><Avatar name={comment.author?.name}/><div className="comment-body"><div className="comment-head"><b>{comment.author?.name}</b>{comment.author?.role==='teacher'&&<ShieldCheck size={14} className="teacher-icon"/>}<time>{formatDate(comment.createdAt)}</time><div className="comment-tools">{own&&<button onClick={()=>setEditing(!editing)} title="Изменить"><Pencil size={14}/></button>}{canDelete&&<button onClick={remove} title="Удалить"><Trash2 size={14}/></button>}</div></div>{editing?<><textarea className="edit-comment" value={value} onChange={e=>setValue(e.target.value)}/><div className="inline-actions"><button onClick={()=>setEditing(false)} className="quiet-button">Отмена</button><button onClick={save} className="button button-small">Сохранить</button></div></>:<p>{comment.content}</p>}{comment.imageUrl&&<img className="comment-image" src={imageUrl(comment.imageUrl)} alt="Вложение комментария"/>}<ErrorMessage error={error}/></div></article>
}

function TopicEditor({edit=false}) {
  const {id}=useParams(),{user}=useAuth(),navigate=useNavigate()
  const [categories,setCategories]=useState([]),[title,setTitle]=useState(''),[content,setContent]=useState(''),[categoryId,setCategoryId]=useState(''),[error,setError]=useState(''),[saving,setSaving]=useState(false),[loading,setLoading]=useState(edit)
  useEffect(()=>{api.categories().then(c=>{setCategories(c);if(!edit&&c[0])setCategoryId(c[0].id)}).catch(e=>setError(e.message))},[])
  useEffect(()=>{if(edit)api.topic(id).then(t=>{setTitle(t.title);setContent(t.content);setCategoryId(t.category?.id||'');if(t.author?.id!==user?.id)navigate('/');}).catch(e=>setError(e.message)).finally(()=>setLoading(false))},[id])
  if(!user)return <AuthRequired/>
  if(loading)return <Loading/>
  const submit=async e=>{e.preventDefault();setSaving(true);setError('');try{let result;if(edit)result=await api.updateTopic(id,{title,content,categoryId});else{const fd=new FormData();fd.append('title',title);fd.append('content',content);fd.append('categoryId',categoryId);const file=e.target.image.files[0];if(file){if(!['image/png','image/jpeg'].includes(file.type))throw new Error('Разрешены только изображения PNG и JPG');if(file.size>5*1024*1024)throw new Error('Размер изображения не должен превышать 5 МБ');fd.append('image',file)}result=await api.createTopic(fd)}navigate(`/topic/${result.id}`)}catch(e){setError(e.message)}finally{setSaving(false)}}
  return <div className="editor-wrap"><PageHeading eyebrow={edit?'РЕДАКТИРОВАНИЕ':'НОВАЯ ПУБЛИКАЦИЯ'} title={edit?'Измени свою тему':'Начни обсуждение'} description="Хороший вопрос — начало большого открытия."/>
    <form className="editor-card" onSubmit={submit}><ErrorMessage error={error}/><label className="field-label">Заголовок темы<input value={title} onChange={e=>setTitle(e.target.value)} maxLength="200" placeholder="Например: Как подготовиться к сессии?" required/><small>{title.length}/200 символов</small></label>
      <label className="field-label">Категория<select value={categoryId} onChange={e=>setCategoryId(e.target.value)} required><option value="" disabled>Выбери категорию</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label className="field-label">Текст публикации<textarea className="editor-textarea" value={content} onChange={e=>setContent(e.target.value)} placeholder="Расскажи подробнее, добавь контекст и детали…" required/></label>
      {!edit&&<label className="upload-zone"><ImagePlus size={25}/><b>Добавить изображение</b><span>PNG или JPG, до 5 МБ</span><input type="file" name="image" accept="image/png,image/jpeg"/></label>}
      <div className="editor-actions"><Link to="/" className="quiet-button">Отмена</Link><button className="button" disabled={saving||!categoryId}>{saving?'Сохранение…':edit?'Сохранить изменения':'Опубликовать тему'} <ArrowUpRight size={17}/></button></div>
    </form>
  </div>
}

function AuthRequired(){return <div className="auth-required"><div className="auth-icon"><GraduationCap/></div><h2>Нужен аккаунт UniSpace</h2><p>Войди или зарегистрируйся, чтобы участвовать в обсуждениях.</p><div className="hero-actions"><Link className="button" to="/login">Войти</Link><Link className="quiet-button" to="/register">Регистрация</Link></div></div>}
function AuthPage({register=false}) {
  const {user,setUser}=useAuth(),navigate=useNavigate(),[name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(false)
  useEffect(()=>{if(user)navigate('/profile')},[user])
  const submit=async e=>{e.preventDefault();setLoading(true);setError('');try{const result=register?await api.register({name,email,password}):await api.login({email,password});saveSession(result.accessToken);setUser(result.user);navigate('/')}catch(e){setError(e.message)}finally{setLoading(false)}}
  return <div className="auth-layout"><div className="auth-decoration"><div className="auth-decoration-content"><div className="brand-mark"><GraduationCap size={28}/></div><h2>Твоя университетская жизнь — в одном месте.</h2><p>Обменивайся знаниями, задавай вопросы и становись частью сообщества.</p><div className="auth-stats"><span><b>01</b> Общайся</span><span><b>02</b> Развивайся</span><span><b>03</b> Находи ответы</span></div></div></div>
    <div className="auth-form-side"><form className="auth-card" onSubmit={submit}><div className="eyebrow">{register?'ПРИСОЕДИНЯЙСЯ К СООБЩЕСТВУ':'С РАДОСТЬЮ СНОВА ВИДИМ'}</div><h1>{register?'Создать аккаунт':'С возвращением!'}</h1><p>{register?'Заполни данные, чтобы начать общаться.':'Войди, чтобы продолжить общение.'}</p><ErrorMessage error={error}/>
      {register&&<label className="field-label">Имя и фамилия<input value={name} onChange={e=>setName(e.target.value)} placeholder="Иван Петров" maxLength="100" required/></label>}
      <label className="field-label">Электронная почта<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@university.ru" required/></label>
      <label className="field-label">Пароль<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Не менее 6 символов" minLength="6" required/></label>
      <button className="button button-full" disabled={loading}>{loading?'Подождите…':register?'Создать аккаунт':'Войти в UniSpace'} <ArrowUpRight size={17}/></button>
      <div className="auth-switch">{register?'Уже есть аккаунт?':'Впервые здесь?'} <Link to={register?'/login':'/register'}>{register?'Войти':'Создать аккаунт'}</Link></div>
    </form></div></div>
}

function ProfilePage() {
  const {user,setUser}=useAuth(),[name,setName]=useState(user?.name||''),[password,setPassword]=useState(''),[message,setMessage]=useState(''),[error,setError]=useState(''),[saving,setSaving]=useState(false)
  if(!user)return <AuthRequired/>
  const submit=async e=>{e.preventDefault();setSaving(true);setError('');setMessage('');try{const body={name};if(password)body.password=password;const updated=await api.updateUser(user.id,body);setUser(updated);setPassword('');setMessage('Профиль успешно обновлён.')}catch(e){setError(e.message)}finally{setSaving(false)}}
  return <><PageHeading eyebrow="ТВОЁ ПРОСТРАНСТВО" title="Мой профиль" description="Управляй данными своего аккаунта."/><div className="profile-layout"><div className="profile-card"><div className="profile-cover"><div className="profile-avatar"><Avatar name={user.name} size="large"/></div></div><h2>{user.name}</h2><span className="role-pill">{user.role==='teacher'?'Преподаватель':'Студент'}</span><div className="profile-info"><div><small>ЭЛЕКТРОННАЯ ПОЧТА</small><b>{user.email}</b></div><div><small>В СООБЩЕСТВЕ С</small><b>{new Date(user.createdAt).toLocaleDateString('ru-RU')}</b></div></div></div>
    <form className="editor-card profile-edit" onSubmit={submit}><div className="eyebrow">НАСТРОЙКИ</div><h2>Данные аккаунта</h2><ErrorMessage error={error}/>{message&&<div className="success-box">{message}</div>}<label className="field-label">Имя<input value={name} onChange={e=>setName(e.target.value)} required maxLength="100"/></label><label className="field-label">Новый пароль <small>Оставь пустым, если не хочешь менять</small><input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength="6" placeholder="Не менее 6 символов"/></label><button className="button" disabled={saving}>{saving?'Сохранение…':'Сохранить изменения'} <CheckCheck size={17}/></button></form></div></>
}

function NotificationsPage() {
  const {user,refreshUnread}=useAuth(),[items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('')
  const load=()=>api.notifications().then(setItems).catch(e=>setError(e.message)).finally(()=>setLoading(false))
  useEffect(()=>{if(user)load();else setLoading(false)},[user])
  const mark=async item=>{try{if(!item.isRead)await api.readNotification(item.id);await refreshUnread();load()}catch(e){setError(e.message)}}
  const all=async()=>{try{await api.readAll();await refreshUnread();load()}catch(e){setError(e.message)}}
  if(!user)return <AuthRequired/>
  return <><PageHeading eyebrow="БУДЬ В КУРСЕ" title="Уведомления" description="Все важные события и ответы на твои темы." action={items.some(x=>!x.isRead)&&<button className="button button-outline" onClick={all}><CheckCheck size={17}/> Прочитать все</button>}/><ErrorMessage error={error}/>
    {loading?<Loading/>:items.length?<div className="notification-list">{items.map(n=><button className={`notification-item ${n.isRead?'read':''}`} key={n.id} onClick={()=>{mark(n);if(n.topic?.id)window.location.href=`/topic/${n.topic.id}`}}><span className="notification-symbol"><MessageCircle/></span><span className="notification-text"><b>{n.message}</b><small>{formatDate(n.createdAt)}</small></span>{!n.isRead&&<i className="unread-dot"/>}<ArrowUpRight size={17}/></button>)}</div>:<Empty title="Новых событий нет" text="Когда кто-нибудь ответит на твою тему, уведомление появится здесь."/>}
  </>
}
function NotFound(){return <div className="not-found"><div className="eyebrow">404 — СТРАНИЦА НЕ НАЙДЕНА</div><h1>Кажется, мы свернули не туда.</h1><p>Но всегда можно вернуться к обсуждениям.</p><Link to="/" className="button">На главную <ArrowUpRight size={17}/></Link></div>}

export default App
