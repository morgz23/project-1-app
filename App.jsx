import { useEffect, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import './App.css'

const STORAGE_KEY = 'car-go-sightings'
const SAVED_KEY = 'car-go-saved'
const LIKED_KEY = 'car-go-liked'

const starterPosts = [
  { id: 'spot-1', name: 'Maya R.', initials: 'MR', make: 'Porsche', model: '911 Carrera', year: '1987', place: 'Ponsonby, Auckland', time: '12 min ago', category: 'Classics', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85', caption: 'That guards-red paint in the late afternoon light. The owner was just as lovely as the car.', likes: 28, comments: [{ id: 'c-1', name: 'Theo K.', text: 'Those Fuchs wheels are perfect.' }] },
  { id: 'spot-2', name: 'Jordan P.', initials: 'JP', make: 'BMW', model: 'M3 Competition', year: '2024', place: 'Britomart, Auckland', time: '38 min ago', category: 'Modern', image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85', caption: 'A deep green M3 tucked into the city. The wheels make the whole spec.', likes: 16, comments: [] },
  { id: 'spot-3', name: 'Ari W.', initials: 'AW', make: 'Mercedes-Benz', model: '300 SL', year: '1955', place: 'Waiheke Island', time: '1 hr ago', category: 'Classics', image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85', caption: 'Still thinking about this one. Easily the most beautiful thing I saw all weekend.', likes: 42, comments: [{ id: 'c-2', name: 'Leah S.', text: 'A proper once-in-a-lifetime spot.' }] },
  { id: 'spot-4', name: 'Sam T.', initials: 'ST', make: 'Audi', model: 'RS 6 Avant', year: '2022', place: 'Mission Bay, Auckland', time: '2 hrs ago', category: 'Modern', image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=85', caption: 'Family wagon, supercar pace. The perfect all-rounder, spotted by the waterfront.', likes: 11, comments: [] },
  { id: 'spot-5', name: 'Nina C.', initials: 'NC', make: 'Nissan', model: 'GT-R Nismo', year: '2021', place: 'Newmarket, Auckland', time: '3 hrs ago', category: 'Performance', image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=85', caption: 'You hear it before you see it. An unreal machine in the middle of an ordinary Tuesday.', likes: 35, comments: [] },
]

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch {
    return fallback
  }
}

async function compressPhoto(file) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.76)
}

function CarGo() {
  const [posts, setPosts] = useState(() => readStorage(STORAGE_KEY, starterPosts))
  const [savedIds, setSavedIds] = useState(() => readStorage(SAVED_KEY, []))
  const [likedIds, setLikedIds] = useState(() => readStorage(LIKED_KEY, []))
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All spots')
  const [sort, setSort] = useState('Latest')
  const [notice, setNotice] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const showingSaved = location.pathname === '/saved'

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(posts)), [posts])
  useEffect(() => localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds)), [savedIds])
  useEffect(() => localStorage.setItem(LIKED_KEY, JSON.stringify(likedIds)), [likedIds])

  const notify = (message) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2600)
  }

  const toggleSave = (id) => {
    setSavedIds((current) => current.includes(id) ? current.filter((savedId) => savedId !== id) : [id, ...current])
  }

  const toggleLike = (id) => {
    const alreadyLiked = likedIds.includes(id)
    setLikedIds((current) => alreadyLiked ? current.filter((likedId) => likedId !== id) : [...current, id])
    setPosts((current) => current.map((post) => post.id === id ? { ...post, likes: Math.max(0, post.likes + (alreadyLiked ? -1 : 1)) } : post))
  }

  const addComment = (id, text) => {
    setPosts((current) => current.map((post) => post.id === id
      ? { ...post, comments: [...post.comments, { id: crypto.randomUUID(), name: 'You', text }] }
      : post))
  }

  const addPost = (post) => {
    setPosts((current) => [post, ...current])
    navigate('/')
    notify('Your sighting is on the feed')
  }

  const deletePost = (id) => {
    setPosts((current) => current.filter((post) => post.id !== id))
    setSavedIds((current) => current.filter((savedId) => savedId !== id))
    setLikedIds((current) => current.filter((likedId) => likedId !== id))
    notify('Sighting deleted')
  }

  const filteredPosts = posts
    .filter((post) => !showingSaved || savedIds.includes(post.id))
    .filter((post) => category === 'All spots' || post.category === category)
    .filter((post) => !query || [post.make, post.model, post.year, post.place, post.caption, post.name].join(' ').toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === 'Most loved' ? b.likes - a.likes : 0)

  const savedCount = savedIds.length

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/" aria-label="Car Go home">
          <span className="brand-mark" aria-hidden="true"><CarIcon /></span>
          <span>car<span className="brand-go">go</span><small>SPOTTED IN THE WILD</small></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink end to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>The feed</NavLink>
          <NavLink to="/saved" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Saved <span className="saved-count">{savedCount}</span></NavLink>
        </nav>
        <button className="post-button" onClick={() => navigate('/create')}><span aria-hidden="true">+</span> Post a sighting</button>
      </header>

      <main className="page-wrap">
        <section className="intro-row">
          <div>
            <p className="eyebrow"><span className="live-dot" /> A community of car spotters</p>
            <h1>Good cars don’t<br /><em>go unnoticed.</em></h1>
            <p className="intro-copy">Catch a beauty out in the wild? Give it a moment in the spotlight.</p>
          </div>
          <div className="intro-stamp" aria-label="A place for car people"><span className="stamp-star">✳</span><span>OUT THERE<br />ON THE ROAD</span></div>
        </section>

        <div className="content-layout">
          <aside className="side-panel">
            <p className="panel-label">YOUR GARAGE DOOR</p>
            <button className={`side-link${!showingSaved ? ' selected' : ''}`} onClick={() => navigate('/')}><span className="side-icon">◉</span> Latest sightings</button>
            <button className={`side-link${showingSaved ? ' selected' : ''}`} onClick={() => navigate('/saved')}><span className="side-icon">♡</span> Your saved cars <span className="side-count">{savedCount}</span></button>
            <div className="side-divider" />
            <p className="panel-label">PICK A MOOD</p>
            {['All spots', 'Classics', 'Modern', 'Performance', 'Electric'].map((tag) => (
              <button key={tag} className={`tag-link${category === tag ? ' selected' : ''}`} onClick={() => setCategory(tag)}><span className={`tag-dot tag-${tag.toLowerCase()}`} />{tag}</button>
            ))}
            <div className="side-note"><span>✳</span><p>Every car has a story.<br />Here’s where they cross paths.</p></div>
          </aside>

          <section className="feed-column" aria-label="Car sightings feed">
            <div className="feed-toolbar">
              <div><p className="eyebrow">THE STREET IS YOUR SHOWROOM</p><h2>{showingSaved ? 'Your saved spots' : 'Out and about'}</h2></div>
              <label className="sort-control">Sort <select value={sort} onChange={(event) => setSort(event.target.value)}><option>Latest</option><option>Most loved</option></select></label>
            </div>
            <div className="filter-row">
              <label className="search-box"><SearchIcon /><input aria-label="Search sightings" placeholder="Search cars, places, people..." value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>/</kbd></label>
              <span className="feed-total">{filteredPosts.length} {filteredPosts.length === 1 ? 'sighting' : 'sightings'}</span>
            </div>
            <Routes>
              <Route path="/create" element={<CreateSighting onSubmit={addPost} onCancel={() => navigate('/')} notify={notify} />} />
              <Route path="*" element={filteredPosts.length
                ? <div className="post-list">{filteredPosts.map((post) => <SightingCard key={post.id} post={post} isSaved={savedIds.includes(post.id)} isLiked={likedIds.includes(post.id)} onSave={toggleSave} onLike={toggleLike} onComment={addComment} onDelete={deletePost} />)}</div>
                : <div className="empty-feed"><span>◎</span><h3>No sightings here yet</h3><p>Try a different search or be the first to share one.</p><button className="post-button" onClick={() => navigate('/create')}>Post a sighting</button></div>
              } />
            </Routes>
          </section>

          <aside className="right-rail">
            <div className="rail-card today-card"><div className="rail-topline"><span>FIELD NOTES</span><span className="field-mark">✳</span></div><h3>It’s a good day<br />to look up.</h3><div className="rail-rule" /><p>Somewhere nearby, somebody’s dream car just turned the corner.</p><button onClick={() => navigate('/create')}>Share what you spotted <span>↗</span></button></div>
            <div className="rail-card tags-card"><div className="rail-topline"><span>ON THE RADAR</span><span>↗</span></div><button onClick={() => { setCategory('Classics'); navigate('/') }}># oldschoolcool</button><button onClick={() => { setCategory('Performance'); navigate('/') }}># builtfordriving</button><button onClick={() => { setCategory('Electric'); navigate('/') }}># quietpower</button></div>
            <p className="rail-footer">A little corner of the internet<br />for people who notice.</p>
          </aside>
        </div>
      </main>
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  )
}

function SightingCard({ post, isSaved, isLiked, onSave, onLike, onComment, onDelete }) {
  const [comment, setComment] = useState('')
  const [showComments, setShowComments] = useState(Boolean(post.comments.length))

  const submitComment = (event) => {
    event.preventDefault()
    const text = comment.trim()
    if (!text) return
    onComment(post.id, text)
    setComment('')
    setShowComments(true)
  }

  const confirmDelete = () => {
    if (window.confirm(`Delete the ${post.make} ${post.model} sighting?`)) onDelete(post.id)
  }

  return (
    <article className="sighting-card">
      <div className="post-meta">
        <div className="avatar">{post.initials || post.name.slice(0, 2).toUpperCase()}</div>
        <div className="poster-info"><strong>{post.name}</strong><span>spotted in <b>{post.place}</b></span></div>
        <time>{post.time || 'just now'}</time>
        <button className={`bookmark-button${isSaved ? ' saved' : ''}`} onClick={() => onSave(post.id)} aria-label={isSaved ? 'Remove saved sighting' : 'Save sighting'} title={isSaved ? 'Remove saved sighting' : 'Save sighting'}><BookmarkIcon filled={isSaved} /></button>
        <button className="delete-button" onClick={confirmDelete} aria-label={`Delete ${post.make} ${post.model} sighting`} title="Delete sighting"><DeleteIcon /></button>
      </div>
      <div className="post-car-heading"><span className="post-category">{post.category}</span><h3>{[post.year, post.make, post.model].filter(Boolean).join(' ')}</h3></div>
      <img className="sighting-photo" src={post.image} alt={`${post.year || ''} ${post.make} ${post.model} spotted in ${post.place}`} />
      <div className="post-caption"><span className="caption-mark">“</span><p>{post.caption}</p></div>
      <div className="post-actions">
        <button className={isLiked ? 'liked' : ''} onClick={() => onLike(post.id)} aria-label={isLiked ? 'Unlike sighting' : 'Like sighting'}><HeartIcon filled={isLiked} /><span>{post.likes}</span></button>
        <button onClick={() => setShowComments((current) => !current)}><CommentIcon /><span>{post.comments.length} {post.comments.length === 1 ? 'reply' : 'replies'}</span></button>
        <span className="post-time">{post.time || 'just now'}</span>
      </div>
      {showComments && <div className="comment-area">
        {post.comments.map((item) => <p className="comment-line" key={item.id}><strong>{item.name}</strong> {item.text}</p>)}
        <form className="comment-form" onSubmit={submitComment}><input aria-label={`Reply to ${post.make} ${post.model}`} placeholder="Add a comment..." value={comment} onChange={(event) => setComment(event.target.value)} /><button type="submit" aria-label="Send comment" disabled={!comment.trim()}><SendIcon /></button></form>
      </div>}
    </article>
  )
}

function CreateSighting({ onSubmit, onCancel, notify }) {
  const [preview, setPreview] = useState('')
  const [photo, setPhoto] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const selectPhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      notify('Choose an image file to continue')
      return
    }
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    if (!photo) {
      notify('Add a photo of the car first')
      return
    }
    setIsSubmitting(true)
    try {
      const image = await compressPhoto(photo)
      onSubmit({
        id: crypto.randomUUID(), name: 'You', initials: 'YO',
        make: formData.get('make').trim(), model: formData.get('model').trim(), year: formData.get('year').trim(),
        place: formData.get('place').trim(), time: 'just now', category: formData.get('category'), image,
        caption: formData.get('caption').trim(), likes: 0, comments: [],
      })
    } catch {
      notify('That photo could not be added. Try a different image.')
      setIsSubmitting(false)
    }
  }

  return (
    <section className="create-panel">
      <div className="create-heading"><button className="back-button" onClick={onCancel} aria-label="Back to feed">←</button><div><p className="eyebrow">ADD TO THE SIGHTINGS</p><h2>What did you spot?</h2></div></div>
      <form className="sighting-form" onSubmit={handleSubmit}>
        <label className={`photo-drop${preview ? ' has-preview' : ''}`}>
          {preview ? <img src={preview} alt="Selected car preview" /> : <><span className="upload-symbol">↥</span><strong>Choose a photo</strong><small>JPG, PNG or WebP</small></>}
          <input type="file" accept="image/*" onChange={selectPhoto} required aria-label="Choose a car photo" />
          {preview && <span className="change-photo">Change photo</span>}
        </label>
        <div className="form-grid">
          <label>Make<input name="make" placeholder="e.g. Porsche" required maxLength="40" /></label>
          <label>Model<input name="model" placeholder="e.g. 911 Carrera" required maxLength="60" /></label>
          <label>Year <span className="optional">optional</span><input name="year" type="number" min="1886" max="2027" placeholder="2024" /></label>
          <label>Spotting type<select name="category"><option>Modern</option><option>Classics</option><option>Performance</option><option>Electric</option></select></label>
          <label className="full-field">Where did you see it?<input name="place" placeholder="Street, neighborhood or city" required maxLength="100" /></label>
          <label className="full-field">Your comment<textarea name="caption" placeholder="Tell us what caught your eye..." required maxLength="400" rows="3" /></label>
        </div>
        <div className="form-actions"><button className="cancel-button" type="button" onClick={onCancel}>Cancel</button><button className="post-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Posting...' : 'Share sighting'} <span>↗</span></button></div>
      </form>
    </section>
  )
}

function CarIcon() {
  return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 18.5h22l-2.2-6a3 3 0 0 0-2.8-1.9H10a3 3 0 0 0-2.8 1.9l-2.2 6Z" /><path d="M4 18.5v5h24v-5M9 23.5v2m14-2v2" /><circle cx="9" cy="19.5" r="1" /><circle cx="23" cy="19.5" r="1" /></svg>
}

function SearchIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></svg>
}

function BookmarkIcon({ filled }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={filled ? 'icon-filled' : ''}><path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-4-6 4V4.8Z" /></svg>
}

function DeleteIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5.5 7l1 14h11l1-14M9 7V4h6v3" /></svg>
}

function HeartIcon({ filled }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={filled ? 'icon-filled' : ''}><path d="M20.8 8.7c0 4.2-8.8 10-8.8 10s-8.8-5.8-8.8-10A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z" /></svg>
}

function CommentIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3.5A7.5 7.5 0 1 1 20 11.5Z" /></svg>
}

function SendIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 3-7.5 18-3.8-7.7L2 9.5 21 3Z" /><path d="M9.7 13.3 21 3" /></svg>
}

function SimpleCarApp() {
  const starterCars = [
    { id: 'car-1', title: 'Porsche 911 Carrera', year: '1987', poster: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85', category: 'Classic' },
    { id: 'car-2', title: 'BMW M3 Competition', year: '2024', poster: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=85', category: 'Modern' },
    { id: 'car-3', title: 'Chevrolet Camaro', year: '1969', poster: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=85', category: 'Classic' },
  ]

  const [cars, setCars] = useState(() => {
    try {
      const storedCars = JSON.parse(localStorage.getItem('simple-cars'))
      if (storedCars?.length) {
        return storedCars.map((car) => car.id === 'car-3'
          ? { ...car, title: 'Chevrolet Camaro', year: '1969', poster: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=85', category: 'Classic' }
          : car)
      }
      return starterCars
    } catch {
      return starterCars
    }
  })

  useEffect(() => {
    localStorage.setItem('simple-cars', JSON.stringify(cars))
  }, [cars])

  const addCar = (car) => {
    setCars((current) => [car, ...current])
  }

  const deleteCar = (id) => {
    setCars((current) => current.filter((car) => car.id !== id))
  }

  return (
    <BrowserRouter>
      <div className="simple-app">
        <header className="simple-header">
          <nav className="simple-nav">
            <NavLink className="simple-brand" to="/">Morgan&apos;s Cars</NavLink>
            <NavLink end to="/" className={({ isActive }) => isActive ? 'simple-nav-link active' : 'simple-nav-link'}>Home</NavLink>
            <NavLink to="/read" className={({ isActive }) => isActive ? 'simple-nav-link active' : 'simple-nav-link'}>Read</NavLink>
            <NavLink to="/create" className={({ isActive }) => isActive ? 'simple-nav-link active' : 'simple-nav-link'}>Create</NavLink>
          </nav>
        </header>

        <main className="simple-main">
          <Routes>
            <Route path="/" element={<SimpleHome cars={cars} />} />
            <Route path="/read" element={<SimpleRead cars={cars} onDelete={deleteCar} />} />
            <Route path="/create" element={<SimpleCreate onAdd={addCar} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

function SimpleHome({ cars }) {
  return (
    <section className="enthusiast-home">
      <div className="welcome-hero">
        <div className="welcome-copy">
          <p className="welcome-kicker">THE ROAD STARTS HERE</p>
          <h1>Welcome, car enthusiast.</h1>
          <p>From timeless classics to modern performance machines, celebrate the cars that make every road feel special.</p>
          <div className="welcome-actions">
            <Link className="welcome-primary" to="/read">Explore the cars</Link>
            <Link className="welcome-secondary" to="/create">Add your favourite</Link>
          </div>
        </div>
        <div className="welcome-feature">
          <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1100&q=85" alt="Sports car on the road" />
          <span>Built for the love of the drive</span>
        </div>
      </div>

      <div className="enthusiast-stats">
        <div><strong>{cars.length}</strong><span>Cars in the collection</span></div>
        <div><strong>3</strong><span>Generations on display</span></div>
        <div><strong>1</strong><span>Shared passion</span></div>
      </div>

      <div className="home-sections">
        <article>
          <span className="section-number">01</span>
          <h2>Discover</h2>
          <p>Browse a handpicked garage of iconic and exciting cars.</p>
        </article>
        <article>
          <span className="section-number">02</span>
          <h2>Share</h2>
          <p>Add a car you admire and give it a place in the collection.</p>
        </article>
        <article>
          <span className="section-number">03</span>
          <h2>Remember</h2>
          <p>Keep the stories, years and machines that inspire you close.</p>
        </article>
      </div>
    </section>
  )
}

function SimpleRead({ cars, onDelete }) {
  if (!cars?.length) {
    return <><h1 className="simple-page-title">Hello from the Read component</h1><p className="simple-empty">No cars have been added yet.</p></>
  }

  return (
    <>
      <h1 className="simple-page-title">Hello from the Read component</h1>
      <div className="simple-car-grid">
        {cars.map((car) => (
          <article className="simple-car-card" key={car.id}>
            <h2>{car.title}</h2>
            <img src={car.poster} alt={car.title} />
            <p>{car.year}</p>
            <button className="simple-delete-button" type="button" onClick={() => onDelete(car.id)}>Delete</button>
          </article>
        ))}
      </div>
    </>
  )
}

function SimpleCreate({ onAdd }) {
  const [title, setTitle] = useState('')
  const [year, setYear] = useState('')
  const [poster, setPoster] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    onAdd({ id: crypto.randomUUID(), title: title.trim(), year: year.trim(), poster: poster.trim(), category: 'Classic' })
  }

  return (
    <section className="simple-create">
      <h1 className="simple-page-title">Create a Car</h1>
      <form className="simple-create-form" onSubmit={handleSubmit}>
        <div className="simple-form-row">
          <label>Car name<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Porsche 911" required /></label>
          <label>Year<input value={year} onChange={(event) => setYear(event.target.value)} placeholder="e.g. 1987" required /></label>
        </div>
        <label className="simple-full-field">Image URL<input value={poster} onChange={(event) => setPoster(event.target.value)} placeholder="https://example.com/car.jpg" required /></label>
        <button className="simple-submit-button" type="submit">Add Car</button>
      </form>
    </section>
  )
}

function App() {
  return <SimpleCarApp />
}

export default App
