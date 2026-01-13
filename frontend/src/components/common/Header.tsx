import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { toggleMenu, closeMenu } from '../../store/slices/appSlice'
import { logout } from '../../store/slices/authSlice'
import LoginModal from '../auth/LoginModal'
import { serviceApi, MenuBaseTag } from '../../services/api'
import './Header.css'

const Header: React.FC = () => {
  const [isSticky, setIsSticky] = useState(false)
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null)
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [menuData, setMenuData] = useState<MenuBaseTag[]>([])
  const [isLoadingMenu, setIsLoadingMenu] = useState(true)
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { isMenuOpen } = useAppSelector((state) => state.app)
  const { isAuthenticated, currentUser } = useAppSelector((state) => state.auth)

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY >= 80)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    dispatch(closeMenu())
  }, [location.pathname, dispatch])

  useEffect(() => {
    const loadMenuData = async () => {
      try {
        setIsLoadingMenu(true)
        const data = await serviceApi.getMenuData()
        console.log('Menu data loaded:', data) // Debug log
        setMenuData(data || [])
      } catch (error) {
        console.error('Error loading menu data:', error)
        setMenuData([])
      } finally {
        setIsLoadingMenu(false)
      }
    }
    loadMenuData()
  }, [])

  const handleMenuToggle = () => {
    dispatch(toggleMenu())
  }

  // Removed handleQuoteClick - let the Link navigate normally to /get-quote

  return (
    <header className={`header-pr nav-bg-b main-header navfix fixed-top menu-white ${isSticky ? 'sticky' : ''}`}>
      <div className="container-fluid m-pad">
        <div className="menu-header">
          <div className="dsk-logo">
            <Link to="/" className="nav-brand">
              <img src="/images/white-logo.png" alt="Logo" className="mega-white-logo" />
              <img src="/images/logo.png" alt="Logo" className="mega-darks-logo" />
            </Link>
          </div>
          <div className="custom-nav" role="navigation">
            <ul className="nav-list">
              {isLoadingMenu && (
                <li>
                  <span className="menu-links" style={{ color: '#999' }}>Loading menu...</span>
                </li>
              )}
              {!isLoadingMenu && menuData.length === 0 && (
                <li>
                  <span className="menu-links" style={{ color: '#999' }}>No menu items</span>
                </li>
              )}
              {!isLoadingMenu && menuData.map((baseTag) => {
                const hasMultipleChildTags = baseTag.childTags.length > 1
                const shouldShowMultiColumn = hasMultipleChildTags
                
                return (
                  <li
                    key={baseTag.id}
                    className={`sbmenu ${shouldShowMultiColumn ? '' : 'rpdropdown'}`}
                    onMouseEnter={() => setHoveredMenu(baseTag.id)}
                    onMouseLeave={() => setHoveredMenu(null)}
                  >
                    <Link to="#" className="menu-links">
                      {baseTag.name}
                    </Link>
                    {/* Always show dropdown if there are child tags OR services, or if base tag has child tags defined */}
                    {(baseTag.childTags.length > 0 || baseTag.services.length > 0) && (
                      <div className={`nx-dropdown ${hoveredMenu === baseTag.id ? 'show' : ''}`}>
                        <div className="sub-menu-section">
                          {baseTag.childTags.length > 0 ? (
                            // Show child tags with services
                            shouldShowMultiColumn ? (
                              <div className="container">
                                <div className="col-md-12">
                                  <div className="sub-menu-center-block">
                                    {baseTag.childTags.map((childTag) => (
                                      <div key={childTag.id} className="sub-menu-column">
                                        <div className="menuheading">{childTag.name}</div>
                                        {childTag.services.length > 0 ? (
                                          <ul>
                                            {childTag.services.map((service) => (
                                              <li key={service.id}>
                                                <Link to={`/service/${service.slug}`}>
                                                  {service.name}
                                                </Link>
                                              </li>
                                            ))}
                                          </ul>
                                        ) : (
                                          <ul>
                                            <li><span style={{ color: '#999', fontStyle: 'italic' }}>No services yet</span></li>
                                          </ul>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="sub-menu-center-block">
                                <div className="sub-menu-column smfull">
                                  {baseTag.childTags[0]?.services.length > 0 ? (
                                    <ul>
                                      {baseTag.childTags[0].services.map((service) => (
                                        <li key={service.id}>
                                          <Link to={`/service/${service.slug}`}>{service.name}</Link>
                                        </li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <ul>
                                      <li><span style={{ color: '#999', fontStyle: 'italic' }}>No services yet</span></li>
                                    </ul>
                                  )}
                                </div>
                              </div>
                            )
                          ) : (
                            // Show services directly under base tag (no child tags)
                            <div className="sub-menu-center-block">
                              <div className="sub-menu-column smfull">
                                {baseTag.services.length > 0 ? (
                                  <ul>
                                    {baseTag.services.map((service) => (
                                      <li key={service.id}>
                                        <Link to={`/service/${service.slug}`}>{service.name}</Link>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <ul>
                                    <li><span style={{ color: '#999', fontStyle: 'italic' }}>No services yet</span></li>
                                  </ul>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
            <ul className="nav-list right-end-btn">
              {isAuthenticated && currentUser && (
                <li className="hidemobile user-info-nav">
                  <span className="user-name">Welcome, {currentUser.username}</span>
                </li>
              )}
              {isAuthenticated && (
                <>
                  <li className="hidemobile">
                    <Link to="/admin/services" className="btn-br bg-btn2 btshad-b2 lnk">
                      Manage Services <span className="circle"></span>
                    </Link>
                  </li>
                  {currentUser?.isAdmin && (
                    <li className="hidemobile">
                      <Link to="/admin/users" className="btn-br bg-btn2 btshad-b2 lnk">
                        User Management <span className="circle"></span>
                      </Link>
                    </li>
                  )}
                </>
              )}
              <li className="hidemobile">
                <Link 
                  to="/get-quote" 
                  className="btn-br bg-btn2 btshad-b2 lnk"
                >
                  Request A Quote <span className="circle"></span>
                </Link>
              </li>
              {isAuthenticated ? (
                <li className="hidemobile">
                  <button
                    className="btn-br bg-btn-danger btshad-b2 lnk"
                    onClick={() => {
                      dispatch(logout())
                      navigate('/')
                    }}
                  >
                    Logout <span className="circle"></span>
                  </button>
                </li>
              ) : (
                <li className="hidemobile" style={{ opacity: 1, visibility: 'visible' }}>
                  <button
                    onClick={() => setIsLoginModalOpen(true)}
                    className="btn-br bg-btn4 btshad-b2 lnk"
                    style={{ 
                      opacity: 1, 
                      visibility: 'visible', 
                      display: 'inline-block',
                      background: '#8b5cf6',
                      color: '#fff',
                      padding: '10px 20px',
                      borderRadius: '5px',
                      textDecoration: 'none',
                      fontWeight: 600,
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    Login <span className="circle"></span>
                  </button>
                </li>
              )}
              <li className="navm- hidedesktop">
                <button className="toggle" onClick={handleMenuToggle} aria-label="Toggle menu">
                  <span></span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Mobile Menu */}
        <nav id="main-nav" className={isMenuOpen ? 'open' : ''}>
          <ul className="first-nav">
            {!isLoadingMenu && menuData.map((baseTag) => (
              <li key={baseTag.id}>
                {baseTag.childTags.length > 0 ? (
                  <>
                    <a href="#">{baseTag.name}</a>
                    <ul>
                      {baseTag.childTags.map((childTag) => (
                        <li key={childTag.id}>
                          <a href="#">{childTag.name}</a>
                          {childTag.services.length > 0 ? (
                            <ul>
                              {childTag.services.map((service) => (
                                <li key={service.id}>
                                  <Link to={`/service/${service.slug}`}>{service.name}</Link>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <ul>
                              <li><span style={{ color: '#999', fontStyle: 'italic' }}>No services yet</span></li>
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : baseTag.services.length > 0 ? (
                  <>
                    <a href="#">{baseTag.name}</a>
                    <ul>
                      {baseTag.services.map((service) => (
                        <li key={service.id}>
                          <Link to={`/service/${service.slug}`}>{service.name}</Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <Link to="#">{baseTag.name}</Link>
                )}
              </li>
            ))}
            {!isAuthenticated && (
              <li>
                <button
                  onClick={() => {
                    setIsLoginModalOpen(true)
                    dispatch(closeMenu())
                  }}
                  className="menu-links"
                  style={{ 
                    color: '#8b5cf6', 
                    fontWeight: '600',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left',
                    padding: 0
                  }}
                >
                  Login
                </button>
              </li>
            )}
            {isAuthenticated && (
              <>
                <li>
                  <Link to="/admin/services" className="menu-links" style={{ color: '#8b5cf6', fontWeight: '600' }}>
                    Manage Services
                  </Link>
                </li>
                {currentUser?.isAdmin && (
                  <li>
                    <Link to="/admin/users" className="menu-links" style={{ color: '#8b5cf6', fontWeight: '600' }}>
                      User Management
                    </Link>
                  </li>
                )}
                <li>
                  <button
                    onClick={() => {
                      dispatch(logout())
                      navigate('/')
                      dispatch(closeMenu())
                    }}
                    className="menu-links"
                    style={{ background: 'none', border: 'none', color: '#dc3545', fontWeight: '600', cursor: 'pointer', width: '100%', textAlign: 'left', padding: 0 }}
                  >
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
          <ul className="bottom-nav">
            {!isAuthenticated && (
              <li className="prb">
                <button
                  onClick={() => {
                    setIsLoginModalOpen(true)
                    dispatch(closeMenu())
                  }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>
                  </svg>
                </button>
              </li>
            )}
            {isAuthenticated && (
              <li className="prb">
                <button
                  onClick={() => {
                    dispatch(logout())
                    navigate('/')
                  }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
                  </svg>
                </button>
              </li>
            )}
            <li className="prb">
              <a href="tel:+919958967356">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 384">
                  <path d="M353.188,252.052c-23.51,0-46.594-3.677-68.469-10.906c-10.719-3.656-23.896-0.302-30.438,6.417l-43.177,32.594
                    c-50.073-26.729-80.917-57.563-107.281-107.26l31.635-42.052c8.219-8.208,11.167-20.198,7.635-31.448
                    c-7.26-21.99-10.948-45.063-10.948-68.583C132.146,13.823,118.323,0,101.333,0H30.813C13.823,0,0,13.823,0,30.813
                    C0,225.563,158.438,384,353.188,384c16.99,0,30.813-13.823,30.813-30.813v-70.323C384,265.875,370.177,252.052,353.188,252.052z" />
                </svg>
              </a>
            </li>
            <li className="prb">
              <a href="mailto:info@brandrin.com">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                  <path d="M0 0h24v24H0z" fill="none"/>
                </svg>
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </header>
  )
}

export default Header

