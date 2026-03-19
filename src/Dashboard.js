import { useState, useEffect } from "react";
import "./Dashboard.css";

const API = "http://localhost:5000/api";

// ════════════════════════════════════════════════════════
// ICONOS
// ════════════════════════════════════════════════════════
const Ico = ({ d, size = 22 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size}
    viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);

const icons = {
  home:      <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
  doc:       <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></>,
  check:     <polyline points="20 6 9 17 4 12"/>,
  user:      <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
  bell:      <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></>,
  calendar:  <><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
  checkCirc: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></>,
  back:      <><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></>,
  upload:    <><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></>,
  logout:    <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
  lock:      <><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></>,
  mail:      <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></>,
  phone:     <><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.55 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></>,
  pin:       <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>,
  close:     <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  share:     <><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></>,
};

// ════════════════════════════════════════════════════════
// HELPERS
// ════════════════════════════════════════════════════════
function fmt(fechaStr, opts) {
  if (!fechaStr) return "-";
  return new Date(fechaStr).toLocaleDateString("es-BO", opts);
}
const fFecha = (f) => fmt(f, { weekday:"long", day:"numeric", month:"long", year:"numeric" });
const fFechaCorta = (f) => fmt(f, { day:"2-digit", month:"2-digit", year:"numeric" });
const fHora  = (f) => f ? new Date(f).toLocaleTimeString("es-BO",{hour:"2-digit",minute:"2-digit"}) : "-";

// ════════════════════════════════════════════════════════
// TOPBAR
// ════════════════════════════════════════════════════════
function Topbar({ usuario, titulo, subtitulo, onBack }) {
  return (
    <header className="topbar">
      <div className="topbar__left">
        {onBack && (
          <button className="topbar__back" onClick={onBack}>
            <Ico d={icons.back} size={20}/>
          </button>
        )}
        <div>
          <span className="topbar__title">{titulo || "Colegio de Marketing"}</span>
          <span className="topbar__sub">{subtitulo || `Portal ${usuario?.rolNombre}`}</span>
        </div>
      </div>
    </header>
  );
}

// ════════════════════════════════════════════════════════
// BOTTOM NAV
// ════════════════════════════════════════════════════════
function BottomNav({ active, onChange }) {
  const items = [
    { key:"inicio",      label:"Inicio",      d: icons.home },
    { key:"nuevas",      label:"Nuevas",      d: icons.doc },
    { key:"pendientes",  label:"Pendientes",  d: icons.doc },
    { key:"completadas", label:"Completadas", d: icons.check },
    { key:"perfil",      label:"Perfil",      d: icons.user },
  ];
  return (
    <nav className="bottom-nav">
      {items.map(({ key, label, d }) => (
        <button key={key}
          className={`bottom-nav__item ${active===key?"bottom-nav__item--active":""}`}
          onClick={() => onChange(key)}>
          <Ico d={d} size={22}/><span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

// ════════════════════════════════════════════════════════
// MODAL BASE
// ════════════════════════════════════════════════════════
function Modal({ title, subtitle, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal__head">
          <div>
            <h3 className="modal__title">{title}</h3>
            {subtitle && <p className="modal__sub">{subtitle}</p>}
          </div>
          <button className="modal__close" onClick={onClose}><Ico d={icons.close} size={18}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════
// VISTA: INICIO (Dashboard)
// ════════════════════════════════════════════════════════
function ViewInicio({ usuario, defensas, loading, onNav }) {
  const counts = {
    nuevas:      defensas.filter(d => d.estadoAsignacion === "pendiente").length,
    pendientes:  defensas.filter(d => d.estadoAsignacion === "aceptada").length,
    completadas: defensas.filter(d => d.estadoAsignacion === "completada").length,
  };
  return (
    <>
      <Topbar usuario={usuario}/>
      <main className="main-content">
        <section className="welcome">
          <h1 className="welcome__title">Bienvenida/o</h1>
          <p className="welcome__name">{usuario.nombre} {usuario.apellido}</p>
          <span className="welcome__rol">{usuario.rolNombre}</span>
        </section>
        <section className="stats">
          {[
            { key:"nuevas",      label:"Nuevas",      ico:icons.bell,      cls:"blue"   },
            { key:"pendientes",  label:"Pendientes",  ico:icons.calendar,  cls:"yellow" },
            { key:"completadas", label:"Completadas", ico:icons.checkCirc, cls:"green"  },
          ].map(({key,label,ico,cls}) => (
            <button key={key} className="stat-card" onClick={() => onNav(key)}>
              <div className={`stat-card__icon stat-card__icon--${cls}`}><Ico d={ico} size={24}/></div>
              <span className="stat-card__num">{loading ? "…" : counts[key]}</span>
              <span className="stat-card__label">{label}</span>
            </button>
          ))}
        </section>
      </main>
    </>
  );
}

// ════════════════════════════════════════════════════════
// VISTA: NUEVAS CONVOCATORIAS
// ════════════════════════════════════════════════════════
function ViewNuevas({ usuario, defensas, loading, onDetalle }) {
  const lista = defensas.filter(d => d.estadoAsignacion === "pendiente");
  return (
    <>
      <Topbar usuario={usuario} titulo="Colegio de Marketing"/>
      <main className="main-content">
        <div className="page-header">
          <h2 className="page-title">Nuevas Convocatorias</h2>
          <p className="page-sub">Revisa y acepta las invitaciones</p>
        </div>
        {loading ? <Spinner/> : lista.length === 0 ? <Empty texto="No hay nuevas convocatorias"/> :
          lista.map(d => (
            <div key={d.idDefensa} className="inv-card">
              <div className="inv-card__head">
                <div>
                  <h3 className="inv-card__nombre">{d.nombreEstudiante} {d.apellidoEstudiante}</h3>
                  <p className="inv-card__titulo">{d.titulo}</p>
                </div>
                <span className="badge badge--nueva">Nueva</span>
              </div>
              <div className="inv-card__meta">
                <p><Ico d={icons.calendar} size={14}/> <strong>Fecha:</strong> {fFecha(d.fecha)}</p>
                <p><Ico d={icons.bell} size={14}/> <strong>Hora:</strong> {fHora(d.fecha)}</p>
                <p><Ico d={icons.pin} size={14}/> <strong>Lugar:</strong> {d.lugar || "Sin lugar"}</p>
              </div>
              <button className="btn-primary" onClick={() => onDetalle(d)}>Ver detalle</button>
            </div>
          ))
        }
      </main>
    </>
  );
}

// ════════════════════════════════════════════════════════
// VISTA: DETALLE CONVOCATORIA
// ════════════════════════════════════════════════════════
function ViewDetalle({ usuario, defensa, onBack, onAceptar, onRechazar }) {
  const [modalRechazo, setModalRechazo] = useState(false);
  const [justificacion, setJustificacion] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAceptar = async () => {
    setLoading(true);
    await onAceptar(defensa.idAsignacion);
    setLoading(false);
  };

  const handleConfirmarRechazo = async () => {
    if (!justificacion.trim()) return;
    setLoading(true);
    await onRechazar(defensa.idAsignacion, justificacion);
    setLoading(false);
    setModalRechazo(false);
  };

  return (
    <>
      <Topbar usuario={usuario}/>
      <main className="main-content">
        <button className="btn-back" onClick={onBack}><Ico d={icons.back} size={16}/> Volver</button>
        <h2 className="page-title" style={{marginBottom:24}}>Detalle de Convocatoria</h2>

        <div className="detail-section">
          <h4 className="detail-section__title">Información del Estudiante</h4>
          <div className="detail-field">
            <span className="detail-field__label">Nombre completo</span>
            <span className="detail-field__value">{defensa.nombreEstudiante} {defensa.apellidoEstudiante}</span>
          </div>
          <div className="detail-field">
            <span className="detail-field__label">Título de tesis</span>
            <span className="detail-field__value">{defensa.titulo}</span>
          </div>
        </div>

        <div className="detail-section">
          <h4 className="detail-section__title">Fecha y Hora</h4>
          <div className="detail-field">
            <span className="detail-field__label">Fecha</span>
            <span className="detail-field__value">{fFecha(defensa.fecha)}</span>
          </div>
          <div className="detail-field">
            <span className="detail-field__label">Hora</span>
            <span className="detail-field__value">{fHora(defensa.fecha)}</span>
          </div>
        </div>

        <div className="detail-section">
          <h4 className="detail-section__title">Ubicación</h4>
          <div className="detail-field">
            <span className="detail-field__label">Lugar</span>
            <span className="detail-field__value">{defensa.lugar || "Sin lugar"}</span>
          </div>
        </div>

        <div className="detail-actions">
          <button className="btn-primary" onClick={handleAceptar} disabled={loading}>
            <Ico d={icons.check} size={16}/> Aceptar convocatoria
          </button>
          <button className="btn-danger" onClick={() => setModalRechazo(true)} disabled={loading}>
            <Ico d={icons.close} size={16}/> Rechazar
          </button>
        </div>
      </main>

      {modalRechazo && (
        <Modal
          title="Rechazar Convocatoria"
          subtitle="Por favor, proporciona un justificativo para rechazar esta convocatoria."
          onClose={() => setModalRechazo(false)}
        >
          <div className="modal__body">
            <label className="form__label">Justificativo del rechazo *</label>
            <textarea
              className="form__textarea"
              placeholder="Ej. Conflicto de horario con otra defensa..."
              value={justificacion}
              onChange={e => setJustificacion(e.target.value)}
            />
          </div>
          <div className="modal__footer">
            <button className="btn-outline" onClick={() => setModalRechazo(false)}>Cancelar</button>
            <button className="btn-danger" onClick={handleConfirmarRechazo} disabled={!justificacion.trim()}>
              Confirmar rechazo
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

// ════════════════════════════════════════════════════════
// VISTA: PENDIENTES
// ════════════════════════════════════════════════════════
function ViewPendientes({ usuario, defensas, loading, onEvidencia }) {
  const lista = defensas.filter(d => d.estadoAsignacion === "aceptada");
  return (
    <>
      <Topbar usuario={usuario}/>
      <main className="main-content">
        <div className="page-header">
          <h2 className="page-title">Defensas Pendientes</h2>
          <p className="page-sub">Defensas aceptadas por completar</p>
        </div>
        {loading ? <Spinner/> : lista.length === 0 ? <Empty texto="No hay defensas pendientes"/> :
          lista.map(d => (
            <div key={d.idDefensa} className="inv-card">
              <h3 className="inv-card__nombre">{d.nombreEstudiante} {d.apellidoEstudiante}</h3>
              <p className="inv-card__titulo">{d.titulo}</p>
              <div className="inv-card__meta">
                <p><strong>Fecha:</strong> {fFechaCorta(d.fecha)}</p>
                <p><strong>Hora:</strong> {fHora(d.fecha)}</p>
                <p><strong>Lugar:</strong> {d.lugar || "Sin lugar"}</p>
              </div>
              <button className="btn-primary" onClick={() => onEvidencia(d)}>
                <Ico d={icons.upload} size={16}/> Completar defensa
              </button>
            </div>
          ))
        }
      </main>
    </>
  );
}

// ════════════════════════════════════════════════════════
// VISTA: SUBIR EVIDENCIA
// ════════════════════════════════════════════════════════
function ViewEvidencia({ usuario, defensa, onBack, onEnviar }) {
  const [imagen, setImagen]       = useState(null);
  const [pdf, setPdf]             = useState(null);
  const [comentarios, setComent]  = useState("");
  const [loading, setLoading]     = useState(false);

  const handleEnviar = async () => {
    setLoading(true);
    await onEnviar({ defensa, imagen, pdf, comentarios });
    setLoading(false);
  };

  return (
    <>
      <Topbar usuario={usuario}/>
      <main className="main-content">
        <button className="btn-back" onClick={onBack}><Ico d={icons.back} size={16}/> Volver</button>
        <h2 className="page-title">Subir Evidencia</h2>
        <p className="page-sub" style={{marginBottom:20}}>{defensa.nombreEstudiante} {defensa.apellidoEstudiante}</p>

        <div className="detail-section">
          <h4 className="detail-section__title">Información de la Defensa</h4>
          <p className="ev-info"><strong>Título:</strong> {defensa.titulo}</p>
          <p className="ev-info"><strong>Fecha:</strong> {fFechaCorta(defensa.fecha)}</p>
          <p className="ev-info"><strong>Hora:</strong> {fHora(defensa.fecha)}</p>
          <p className="ev-info"><strong>Lugar:</strong> {defensa.lugar}</p>
        </div>

        <div className="detail-section">
          <h4 className="detail-section__title">Subir Imagen de Asistencia</h4>
          <input type="file" accept="image/*" className="file-input"
            onChange={e => setImagen(e.target.files[0])}/>
          <p className="file-hint">Fotografía del acta de defensa o evidencia del asistente</p>
        </div>

        <div className="detail-section">
          <h4 className="detail-section__title">Subir Archivo PDF del Informe</h4>
          <input type="file" accept=".pdf" className="file-input"
            onChange={e => setPdf(e.target.files[0])}/>
          <p className="file-hint">Informe de la defensa en formato PDF</p>
        </div>

        <div className="detail-section">
          <h4 className="detail-section__title">Comentarios</h4>
          <textarea className="form__textarea"
            placeholder="Observaciones adicionales sobre la defensa..."
            value={comentarios}
            onChange={e => setComent(e.target.value)}/>
        </div>

        <button className="btn-primary btn-primary--full" onClick={handleEnviar} disabled={loading}>
          {loading ? <><span className="btn-spinner"/></> : <><Ico d={icons.upload} size={16}/></>}
          {loading ? " Enviando..." : " Enviar evidencia"}
        </button>
      </main>
    </>
  );
}

// ════════════════════════════════════════════════════════
// VISTA: COMPLETADAS
// ════════════════════════════════════════════════════════
function ViewCompletadas({ usuario, defensas, loading }) {
  const lista = defensas.filter(d => d.estadoAsignacion === "completada");
  return (
    <>
      <Topbar usuario={usuario}/>
      <main className="main-content">
        <div className="page-header">
          <h2 className="page-title">Defensas Completadas</h2>
          <p className="page-sub">Historial de defensas realizadas</p>
        </div>
        {loading ? <Spinner/> :
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th>Perfil de tesis</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {lista.length === 0
                  ? <tr><td colSpan={4} style={{textAlign:"center",color:"#9aa5b4",padding:"32px"}}>Sin registros</td></tr>
                  : lista.map(d => (
                    <tr key={d.idDefensa}>
                      <td className="td-bold">{d.nombreEstudiante} {d.apellidoEstudiante}</td>
                      <td className="td-truncate">{d.titulo}</td>
                      <td>{fFechaCorta(d.fecha)}</td>
                      <td>
                        <span className={`badge ${d.estadoPago==="pagado"?"badge--pagado":"badge--pend-pago"}`}>
                          {d.estadoPago==="pagado" ? "Pago realizado" : "Pendiente"}
                        </span>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
        }
      </main>
    </>
  );
}

// ════════════════════════════════════════════════════════
// VISTA: PERFIL
// ════════════════════════════════════════════════════════
function ViewPerfil({ usuario, onLogout }) {
  const [modalPass, setModalPass]   = useState(false);
  const [notifs, setNotifs]         = useState(true);
  const [passForm, setPassForm]     = useState({ actual:"", nueva:"", confirmar:"" });
  const [passMsg, setPassMsg]       = useState("");

  const handleChangePass = async () => {
    if (passForm.nueva !== passForm.confirmar) {
      setPassMsg("Las contraseñas no coinciden"); return;
    }
    setPassMsg("Contraseña actualizada ✓");
    setTimeout(() => { setModalPass(false); setPassMsg(""); setPassForm({actual:"",nueva:"",confirmar:""}); }, 1500);
  };

  return (
    <>
      <Topbar usuario={usuario}/>
      <main className="main-content">
        <div className="page-header">
          <h2 className="page-title">Mi Perfil</h2>
          <p className="page-sub">Gestiona tu información personal</p>
        </div>

        {/* Avatar */}
        <div className="profile-avatar-row">
          <div className="profile-avatar"><Ico d={icons.user} size={32}/></div>
          <div>
            <p className="profile-nombre">{usuario.nombre} {usuario.apellido}</p>
            <p className="profile-rol">{usuario.rolNombre}</p>
          </div>
        </div>

        {/* Info */}
        <div className="detail-section">
          <h4 className="detail-section__title"><Ico d={icons.user} size={14}/> Información Personal</h4>
          <div className="profile-field">
            <span className="detail-field__label">Nombre completo</span>
            <span className="detail-field__value">{usuario.nombre} {usuario.apellido}</span>
          </div>
          <div className="profile-field">
            <span className="detail-field__label"><Ico d={icons.mail} size={13}/> Correo electrónico</span>
            <span className="detail-field__value">{usuario.correo}</span>
          </div>
          <div className="profile-field">
            <span className="detail-field__label"><Ico d={icons.phone} size={13}/> Teléfono</span>
            <span className="detail-field__value">{usuario.telefono || "No registrado"}</span>
          </div>
        </div>

        {/* Seguridad */}
        <div className="detail-section">
          <h4 className="detail-section__title"><Ico d={icons.lock} size={14}/> Seguridad</h4>
          <button className="btn-outline btn-outline--full" onClick={() => setModalPass(true)}>
            <Ico d={icons.lock} size={16}/> Cambiar contraseña
          </button>
        </div>

        {/* Notificaciones */}
        <div className="detail-section">
          <h4 className="detail-section__title"><Ico d={icons.bell} size={14}/> Notificaciones</h4>
          <div className="toggle-row">
            <div>
              <p className="toggle-label">Activar notificaciones</p>
              <p className="toggle-sub">Recibir alertas de nuevas convocatorias</p>
            </div>
            <button className={`toggle ${notifs?"toggle--on":""}`} onClick={() => setNotifs(!notifs)}>
              <span className="toggle__knob"/>
            </button>
          </div>
        </div>

        <button className="btn-logout-full" onClick={onLogout}>
          <Ico d={icons.logout} size={18}/> Cerrar sesión
        </button>
      </main>

      {modalPass && (
        <Modal title="Cambiar Contraseña"
          subtitle="Ingresa tu contraseña actual y la nueva contraseña."
          onClose={() => setModalPass(false)}>
          <div className="modal__body">
            {["actual","nueva","confirmar"].map((k, i) => (
              <div key={k} className="form__group" style={{marginBottom:14}}>
                <label className="form__label">
                  {k==="actual"?"Contraseña actual":k==="nueva"?"Nueva contraseña":"Confirmar nueva contraseña"}
                </label>
                <input type="password" className="form__input"
                  value={passForm[k]}
                  onChange={e => setPassForm({...passForm,[k]:e.target.value})}/>
              </div>
            ))}
            {passMsg && <p className={`form__msg ${passMsg.includes("✓")?"form__msg--ok":"form__error"}`}>{passMsg}</p>}
          </div>
          <div className="modal__footer">
            <button className="btn-outline" onClick={() => setModalPass(false)}>Cancelar</button>
            <button className="btn-primary" onClick={handleChangePass}>Cambiar contraseña</button>
          </div>
        </Modal>
      )}
    </>
  );
}

// ════════════════════════════════════════════════════════
// SPINNER / EMPTY
// ════════════════════════════════════════════════════════
function Spinner() {
  return <div className="loading"><div className="loading__spinner"/><p>Cargando...</p></div>;
}
function Empty({ texto }) {
  return <div className="empty">{texto}</div>;
}

// ════════════════════════════════════════════════════════
// VISTAS (ADMIN)
// ════════════════════════════════════════════════════════
function ViewAdminDefensas({ usuario, defensas, loading, onIrCrear, onRecargar }) {
  return (
    <>
      <div className="admin-page-head">
        <div>
          <h2 className="admin-page-title">Gestión de Defensas</h2>
          <p className="admin-page-sub">Crea y administra el cronograma de defensas</p>
        </div>
        <div className="admin-page-actions">
          <button className="btn-primary" onClick={onIrCrear}>
            <Ico d={icons.doc} size={16}/> Nueva defensa
          </button>
          <button className="btn-outline" onClick={onRecargar}>Recargar</button>
        </div>
      </div>

      <div className="admin-panel">
        <div className="page-header">
          <h3 className="page-title">Próximas defensas</h3>
          <p className="page-sub">Defensas programadas para los próximos días</p>
        </div>

        {loading ? <Spinner/> :
          defensas.length === 0 ? <Empty texto="Aún no hay defensas registradas"/> :
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th>Perfil de tesis</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Lugar</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {defensas.map(d => (
                  <tr key={d.idDefensa}>
                    <td className="td-bold">{d.nombreEstudiante} {d.apellidoEstudiante}</td>
                    <td className="td-truncate">{d.titulo}</td>
                    <td>{fFechaCorta(d.fecha)}</td>
                    <td>{fHora(d.fecha)}</td>
                    <td className="td-truncate">{d.lugar || "-"}</td>
                    <td>{d.estado || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
      </div>
    </>
  );
}

function ViewAdminCrearDefensa({ usuario, onBack, onCreada }) {
  const [form, setForm] = useState({
    estudianteNombre: "",
    estudianteApellido: "",
    titulo: "",
    fecha: "",
    hora: "",
    lugar: "",
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const set = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }));

  const handleCrear = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    try {
      const iso = form.fecha && form.hora
        ? new Date(`${form.fecha}T${form.hora}:00`).toISOString().slice(0, 19).replace("T", " ")
        : null;

      const res = await fetch(`${API}/defensas`, {
        method: "POST",
        headers: { "Content-Type":"application/json" },
        body: JSON.stringify({
          estudianteNombre: form.estudianteNombre.trim(),
          estudianteApellido: form.estudianteApellido.trim(),
          titulo: form.titulo.trim(),
          fecha: iso,
          lugar: form.lugar.trim(),
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setMsg(data.mensaje || data.error || "No se pudo crear la defensa");
      } else {
        setMsg("Defensa creada ✓");
        onCreada?.();
      }
    } catch (err) {
      setMsg("No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h2 className="admin-page-title">Nueva defensa</h2>
          <p className="admin-page-sub">Registrar convocatoria</p>
        </div>
        <div className="admin-page-actions">
          <button className="btn-outline" type="button" onClick={onBack}>Volver</button>
        </div>
      </div>

      <form className="admin-panel" onSubmit={handleCrear}>
        <div className="page-header">
          <h3 className="page-title">Crear nueva defensa</h3>
          <p className="page-sub">Completa los datos para registrar la defensa</p>
        </div>

        <div className="detail-section">
          <h4 className="detail-section__title">Datos del estudiante</h4>
          <div className="form__group" style={{marginBottom:14}}>
            <label className="form__label">Nombre *</label>
            <input className="form__input" value={form.estudianteNombre} onChange={set("estudianteNombre")} required/>
          </div>
          <div className="form__group" style={{marginBottom:14}}>
            <label className="form__label">Apellido *</label>
            <input className="form__input" value={form.estudianteApellido} onChange={set("estudianteApellido")} required/>
          </div>

          <h4 className="detail-section__title" style={{marginTop:10}}>Perfil de tesis</h4>
          <div className="form__group" style={{marginBottom:14}}>
            <label className="form__label">Título *</label>
            <input className="form__input" value={form.titulo} onChange={set("titulo")} required/>
          </div>

          <h4 className="detail-section__title" style={{marginTop:10}}>Fecha, hora y lugar</h4>
          <div className="form__group" style={{marginBottom:14}}>
            <label className="form__label">Fecha *</label>
            <input type="date" className="form__input" value={form.fecha} onChange={set("fecha")} required/>
          </div>
          <div className="form__group" style={{marginBottom:14}}>
            <label className="form__label">Hora *</label>
            <input type="time" className="form__input" value={form.hora} onChange={set("hora")} required/>
          </div>
          <div className="form__group" style={{marginBottom:14}}>
            <label className="form__label">Lugar</label>
            <input className="form__input" value={form.lugar} onChange={set("lugar")} placeholder="Ej. UMSS - Aula 3"/>
          </div>

          {msg && <p className={msg.includes("✓") ? "form__msg form__msg--ok" : "form__error"}>{msg}</p>}

          <button className="btn-primary btn-primary--full" type="submit" disabled={loading}>
            {loading ? "Creando..." : "Crear defensa"}
          </button>
        </div>
      </form>
    </>
  );
}

function ViewAdminDashboard({ defensas }) {
  const hoy = new Date();
  const y = hoy.getFullYear();
  const m = hoy.getMonth();
  const d = hoy.getDate();
  const defensasHoy = defensas.filter(x => {
    const fx = new Date(x.fecha);
    return fx.getFullYear() === y && fx.getMonth() === m && fx.getDate() === d;
  }).length;

  const proximas = defensas
    .slice()
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
    .slice(0, 3);

  const cards = [
    { label:"Defensas hoy", value:defensasHoy, tone:"blue" },
    { label:"Defensas sin asignar", value:0, tone:"orange" },
    { label:"Convocatorias enviadas", value:defensas.length, tone:"purple" },
    { label:"Defensas completadas", value:0, tone:"green" },
    { label:"Pagos pendientes", value:0, tone:"yellow" },
  ];

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h2 className="admin-page-title">Dashboard</h2>
          <p className="admin-page-sub">Resumen general del sistema de defensas de tesis</p>
        </div>
      </div>

      <div className="admin-cards">
        {cards.map(c => (
          <div key={c.label} className="admin-card">
            <div className="admin-card__top">
              <span className="admin-card__label">{c.label}</span>
              <span className={`admin-card__ico admin-card__ico--${c.tone}`} />
            </div>
            <div className="admin-card__value">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="admin-panel">
        <div className="admin-panel__head">
          <div>
            <h3 className="page-title">Próximas defensas</h3>
            <p className="page-sub">Defensas programadas para los próximos días</p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Título de tesis</th>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Lugar</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {proximas.length === 0
                ? <tr><td colSpan={6} style={{textAlign:"center",color:"#9aa5b4",padding:"32px"}}>Sin registros</td></tr>
                : proximas.map(x => (
                  <tr key={x.idDefensa}>
                    <td className="td-bold">{x.nombreEstudiante} {x.apellidoEstudiante}</td>
                    <td className="td-truncate">{x.titulo}</td>
                    <td>{fFechaCorta(x.fecha)}</td>
                    <td>{fHora(x.fecha)}</td>
                    <td className="td-truncate">{x.lugar || "-"}</td>
                    <td>{x.estado || "-"}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function ViewAdminDelegados({ usuario }) {
  const [loading, setLoading] = useState(true);
  const [delegados, setDelegados] = useState([]);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null); // { mode: "new"|"edit", delegado?: {...} }

  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    correo: "",
    telefono: "",
    password: "",
  });

  const cargar = () => {
    setLoading(true);
    setError("");
    fetch(`${API}/admin/delegados`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setDelegados(d.delegados || []);
        else setError(d.mensaje || d.error || "No se pudo cargar delegados");
      })
      .catch(() => setError("No se pudo conectar con el servidor"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNew = () => {
    setForm({ nombre: "", apellido: "", correo: "", telefono: "", password: "" });
    setModal({ mode: "new" });
  };

  const openEdit = (d) => {
    setForm({
      nombre: d.nombre || "",
      apellido: d.apellido || "",
      correo: d.correo || "",
      telefono: d.telefono || "",
      password: "",
    });
    setModal({ mode: "edit", delegado: d });
  };

  const save = async () => {
    setError("");
    try {
      if (modal?.mode === "new") {
        const res = await fetch(`${API}/admin/delegados`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: form.nombre.trim(),
            apellido: form.apellido.trim(),
            correo: form.correo.trim(),
            telefono: form.telefono.trim(),
            password: form.password,
          }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.mensaje || data.error || "No se pudo crear");
      } else if (modal?.mode === "edit") {
        const res = await fetch(`${API}/admin/delegados/${modal.delegado.idUsuario}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: form.nombre.trim(),
            apellido: form.apellido.trim(),
            correo: form.correo.trim(),
            telefono: form.telefono.trim(),
            password: form.password,
          }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.mensaje || data.error || "No se pudo actualizar");
      }
      setModal(null);
      cargar();
    } catch (e) {
      setError(e.message || "Error");
    }
  };

  const setActivo = async (idUsuario, activo) => {
    setError("");
    try {
      const res = await fetch(`${API}/admin/usuario/${idUsuario}/activo`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activo }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.mensaje || data.error || "No se pudo actualizar");
      cargar();
    } catch (e) {
      setError(e.message || "Error");
    }
  };

  const eliminar = async (idUsuario) => {
    if (!window.confirm("¿Deseas desactivar este delegado?")) return;
    setError("");
    try {
      const res = await fetch(`${API}/admin/delegados/${idUsuario}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.mensaje || data.error || "No se pudo desactivar");
      cargar();
    } catch (e) {
      setError(e.message || "Error");
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h2 className="admin-page-title">Gestión de Delegados</h2>
          <p className="admin-page-sub">Administra los delegados registrados</p>
        </div>
        <div className="admin-page-actions">
          <button className="btn-primary" type="button" onClick={openNew}>
            <Ico d={icons.user} size={16} /> Nuevo delegado
          </button>
          <button className="btn-outline" type="button" onClick={cargar}>Recargar</button>
        </div>
      </div>

      <div className="admin-panel">
        {loading ? <Spinner /> : (
          <>
            {error && <p className="form__error" style={{ marginBottom: 12 }}>{error}</p>}

            {delegados.length === 0 ? <Empty texto="No hay delegados registrados" /> : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Teléfono</th>
                      <th>Estado</th>
                      <th style={{ width: 260 }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {delegados.map((d) => (
                      <tr key={d.idUsuario}>
                        <td className="td-bold">{d.nombre} {d.apellido}</td>
                        <td>{d.correo}</td>
                        <td>{d.telefono || "-"}</td>
                        <td>
                          <span className={`badge ${d.activo ? "badge--pagado" : "badge--pend-pago"}`}>
                            {d.activo ? "Activo" : "Inactivo"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <button className="btn-outline" type="button" onClick={() => openEdit(d)}>Editar</button>
                            {d.activo ? (
                              <button className="btn-outline" type="button" onClick={() => setActivo(d.idUsuario, false)}>Desactivar</button>
                            ) : (
                              <button className="btn-outline" type="button" onClick={() => setActivo(d.idUsuario, true)}>Activar</button>
                            )}
                            <button className="btn-danger" type="button" onClick={() => eliminar(d.idUsuario)}>Eliminar</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {modal && (
        <Modal
          title={modal.mode === "new" ? "Nuevo delegado" : "Editar delegado"}
          subtitle={modal.mode === "new"
            ? "Crea un nuevo usuario con rol Delegado."
            : "Edita los datos del delegado. (Contraseña opcional)"}
          onClose={() => setModal(null)}
        >
          <div className="modal__body">
            <div className="form__group" style={{ marginBottom: 12 }}>
              <label className="form__label">Nombre *</label>
              <input className="form__input" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
            </div>
            <div className="form__group" style={{ marginBottom: 12 }}>
              <label className="form__label">Apellido *</label>
              <input className="form__input" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} />
            </div>
            <div className="form__group" style={{ marginBottom: 12 }}>
              <label className="form__label">Correo *</label>
              <input className="form__input" type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
            </div>
            <div className="form__group" style={{ marginBottom: 12 }}>
              <label className="form__label">Teléfono</label>
              <input className="form__input" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
            </div>
            <div className="form__group">
              <label className="form__label">{modal.mode === "new" ? "Contraseña *" : "Nueva contraseña (opcional)"}</label>
              <input className="form__input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
          </div>
          <div className="modal__footer">
            <button className="btn-outline" type="button" onClick={() => setModal(null)}>Cancelar</button>
            <button
              className="btn-primary"
              type="button"
              onClick={save}
              disabled={
                !form.nombre.trim() ||
                !form.apellido.trim() ||
                !form.correo.trim() ||
                (modal.mode === "new" && !form.password)
              }
            >
              Guardar
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

function ViewAdminInvitaciones({ usuario }) {
  const [loading, setLoading] = useState(true);
  const [invitaciones, setInvitaciones] = useState([]);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [lastToken, setLastToken] = useState("");

  const cargar = () => {
    setLoading(true);
    setError("");
    fetch(`${API}/admin/invitaciones`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setInvitaciones(d.invitaciones || []);
        else setError(d.mensaje || d.error || "No se pudo cargar invitaciones");
      })
      .catch(() => setError("No se pudo conectar con el servidor"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargar();
  }, []);

  const crear = async () => {
    setCreating(true);
    setError("");
    try {
      const res = await fetch(`${API}/admin/invitaciones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creadoPor: usuario.id }),
      });
      const data = await res.json();
      if (!data.ok || !data.token) throw new Error(data.mensaje || data.error || "No se pudo crear la invitación");
      setLastToken(data.token);
      cargar();
    } catch (e) {
      setError(e.message || "Error al crear invitación");
    } finally {
      setCreating(false);
    }
  };

  const copiar = async (token) => {
    const base = window.location.origin;
    const link = `${base}/?token=${encodeURIComponent(token)}`;
    try {
      await navigator.clipboard.writeText(link);
      alert("Enlace copiado al portapapeles");
    } catch {
      window.prompt("Copia el enlace:", link);
    }
  };

  const fmtFechaHora = (f) => f ? new Date(f).toLocaleString("es-BO") : "-";

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h2 className="admin-page-title">Invitaciones</h2>
          <p className="admin-page-sub">Gestiona los enlaces de registro para nuevos delegados</p>
        </div>
        <div className="admin-page-actions">
          <button className="btn-primary" type="button" onClick={crear} disabled={creating}>
            <Ico d={icons.share} size={16} /> {creating ? "Generando..." : "Nueva invitación"}
          </button>
          <button className="btn-outline" type="button" onClick={cargar}>Recargar</button>
        </div>
      </div>

      <div className="admin-panel">
        {lastToken && (
          <div className="detail-section" style={{ marginBottom: 16 }}>
            <h4 className="detail-section__title">Última invitación generada</h4>
            <p className="ev-info" style={{ marginBottom: 8 }}>
              Enlace de registro (solo para delegados invitados):
            </p>
            <code style={{ display: "block", padding: "8px 10px", background: "#f8f9fb", borderRadius: 8, fontSize: ".8rem", overflowX: "auto" }}>
              {`${window.location.origin}/?token=${lastToken}`}
            </code>
          </div>
        )}

        {loading ? <Spinner /> : (
          <>
            {error && <p className="form__error" style={{ marginBottom: 12 }}>{error}</p>}
            {invitaciones.length === 0 ? (
              <Empty texto="Aún no hay invitaciones generadas" />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Estado</th>
                      <th>Fecha creación</th>
                      <th>Fecha uso</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invitaciones.map((inv) => (
                      <tr key={inv.idInvitacion}>
                        <td className="td-truncate">{inv.token}</td>
                        <td>
                          <span className={`badge ${inv.usado ? "badge--pagado" : "badge--pend-pago"}`}>
                            {inv.usado ? "Usado" : "Disponible"}
                          </span>
                        </td>
                        <td>{fmtFechaHora(inv.fechaCreacion)}</td>
                        <td>{fmtFechaHora(inv.fechaUso)}</td>
                        <td>
                          <button className="btn-outline" type="button" onClick={() => copiar(inv.token)}>
                            Copiar enlace
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

function ViewAdminPagos() {
  const [estado, setEstado] = useState("pendiente"); // "pendiente" | "pagado"
  const [loading, setLoading] = useState(true);
  const [lista, setLista] = useState([]);
  const [error, setError] = useState("");

  const cargar = (est = estado) => {
    setLoading(true);
    setError("");
    fetch(`${API}/admin/pagos?estado=${est}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setLista(d.pagos || []);
        else setError(d.mensaje || d.error || "No se pudieron cargar los pagos");
      })
      .catch(() => setError("No se pudo conectar con el servidor"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargar("pendiente");
  }, []);

  const cambiarEstadoVista = (nuevo) => {
    setEstado(nuevo);
    cargar(nuevo);
  };

  const marcar = async (idDefensa, nuevoEstado) => {
    setError("");
    try {
      const res = await fetch(`${API}/admin/pagos/${idDefensa}/marcar`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.mensaje || data.error || "No se pudo actualizar el pago");
      cargar(estado);
    } catch (e) {
      setError(e.message || "Error al actualizar pago");
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h2 className="admin-page-title">Pagos Pendientes</h2>
          <p className="admin-page-sub">Control de pagos simbólicos a delegados</p>
        </div>
        <div className="admin-page-actions">
          <button
            className={`btn-outline${estado === "pendiente" ? " btn-outline--active" : ""}`}
            type="button"
            onClick={() => cambiarEstadoVista("pendiente")}
          >
            Pendientes
          </button>
          <button
            className={`btn-outline${estado === "pagado" ? " btn-outline--active" : ""}`}
            type="button"
            onClick={() => cambiarEstadoVista("pagado")}
          >
            Pagados
          </button>
        </div>
      </div>

      <div className="admin-panel">
        {loading ? <Spinner /> : (
          <>
            {error && <p className="form__error" style={{ marginBottom: 12 }}>{error}</p>}
            {lista.length === 0 ? (
              <Empty texto={estado === "pendiente" ? "No hay pagos pendientes" : "No hay pagos registrados"} />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Estudiante</th>
                      <th>Perfil de tesis</th>
                      <th>Fecha defensa</th>
                      <th>Estado pago</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((d) => (
                      <tr key={d.idDefensa}>
                        <td className="td-bold">{d.nombreEstudiante} {d.apellidoEstudiante}</td>
                        <td className="td-truncate">{d.titulo}</td>
                        <td>{fFechaCorta(d.fecha)}</td>
                        <td>
                          <span className={`badge ${d.estadoPago === "pagado" ? "badge--pagado" : "badge--pend-pago"}`}>
                            {d.estadoPago === "pagado" ? "Pagado" : "Pendiente"}
                          </span>
                        </td>
                        <td>
                          {d.estadoPago === "pagado" ? (
                            <button
                              className="btn-outline"
                              type="button"
                              onClick={() => marcar(d.idDefensa, "pendiente")}
                            >
                              Marcar como pendiente
                            </button>
                          ) : (
                            <button
                              className="btn-primary"
                              type="button"
                              style={{ backgroundColor: "#1a9e57" }}
                              onClick={() => marcar(d.idDefensa, "pagado")}
                            >
                              Pago realizado
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

function AdminSidebar({ usuario, active, onChange, onLogout }) {
  const items = [
    { key:"admin_dashboard", label:"Dashboard" },
    { key:"admin_defensas", label:"Gestión de Defensas" },
    { key:"admin_delegados", label:"Gestión de Delegados" },
    { key:"admin_invitaciones", label:"Invitaciones" },
    { key:"admin_pagos", label:"Pagos Pendientes" },
  ];
  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <div className="admin-brand__title">Colegio de Marketing</div>
        <div className="admin-brand__sub">Panel Administrador</div>
      </div>

      <div className="admin-menu">
        {items.map(it => (
          <button
            key={it.key}
            className={`admin-menu__item ${active===it.key ? "admin-menu__item--active" : ""}`}
            onClick={() => onChange(it.key)}
            type="button"
          >
            <span className="admin-dot" />
            {it.label}
          </button>
        ))}
      </div>

      <div className="admin-user">
        <div className="admin-user__avatar">AD</div>
        <div className="admin-user__meta">
          <div className="admin-user__name">{usuario.nombre} {usuario.apellido}</div>
          <div className="admin-user__mail">{usuario.correo}</div>
        </div>
      </div>

      <button className="admin-logout" onClick={onLogout} type="button">
        <Ico d={icons.logout} size={18}/> Cerrar sesión
      </button>
    </aside>
  );
}

// ════════════════════════════════════════════════════════
// DASHBOARD PRINCIPAL
// ════════════════════════════════════════════════════════
export default function Dashboard({ usuario, onLogout }) {
  const [nav, setNav]           = useState("inicio");
  const [defensas, setDefensas] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [detalle, setDetalle]   = useState(null);   // defensa seleccionada para ver detalle
  const [evidencia, setEvidencia] = useState(null); // defensa para subir evidencia

  useEffect(() => {
    const url = usuario.rol === 0
      ? `${API}/defensas`
      : `${API}/defensas/${usuario.id}`;
    fetch(url)
      .then(r => r.json())
      .then(d => { if (d.ok) setDefensas(d.defensas); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [usuario]);

  const recargar = () => {
    setLoading(true);
    const url = usuario.rol === 0 ? `${API}/defensas` : `${API}/defensas/${usuario.id}`;
    fetch(url).then(r=>r.json()).then(d=>{if(d.ok)setDefensas(d.defensas);}).finally(()=>setLoading(false));
  };

  const handleAceptar = async (idAsignacion) => {
    await fetch(`${API}/asignacion/${idAsignacion}/estado`, {
      method:"PUT", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({ estado:"aceptada" }),
    });
    setDetalle(null); setNav("pendientes"); recargar();
  };

  const handleRechazar = async (idAsignacion, justificacion) => {
    await fetch(`${API}/asignacion/${idAsignacion}/estado`, {
      method:"PUT", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({ estado:"rechazada", justificacion }),
    });
    setDetalle(null); setNav("nuevas"); recargar();
  };

  const handleEvidencia = async ({ defensa, imagen, pdf, comentarios }) => {
    // En producción: usar FormData para subir archivos
    await fetch(`${API}/asignacion/${defensa.idAsignacion}/completar`, {
      method:"PUT", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({ comentarios }),
    });
    setEvidencia(null); setNav("completadas"); recargar();
  };

  const handleNav = (key) => {
    setDetalle(null); setEvidencia(null); setNav(key);
  };

  // ── Render de pantallas ────────────────────────────────────
  const renderView = () => {
    // ── ADMIN ───────────────────────────────────────────────
    if (usuario.rol === 0) {
      switch(nav) {
        case "admin_dashboard":
          return <ViewAdminDashboard defensas={defensas} />;
        case "admin_delegados":
          return <ViewAdminDelegados usuario={usuario} />;
        case "admin_invitaciones":
          return <ViewAdminInvitaciones usuario={usuario} />;
        case "admin_pagos":
          return <ViewAdminPagos />;
        case "admin_crear":
          return (
            <ViewAdminCrearDefensa
              usuario={usuario}
              onBack={() => setNav("admin_defensas")}
              onCreada={() => { recargar(); setNav("admin_defensas"); }}
            />
          );
        case "admin_defensas":
        default:
          return (
            <ViewAdminDefensas
              usuario={usuario}
              defensas={defensas}
              loading={loading}
              onIrCrear={() => setNav("admin_crear")}
              onRecargar={recargar}
            />
          );
      }
    }

    // Sub-vistas que no tienen bottom nav activo fijo
    if (detalle) return (
      <ViewDetalle usuario={usuario} defensa={detalle}
        onBack={() => setDetalle(null)}
        onAceptar={handleAceptar}
        onRechazar={handleRechazar}/>
    );
    if (evidencia) return (
      <ViewEvidencia usuario={usuario} defensa={evidencia}
        onBack={() => setEvidencia(null)}
        onEnviar={handleEvidencia}/>
    );

    switch(nav) {
      case "inicio":      return <ViewInicio      usuario={usuario} defensas={defensas} loading={loading} onNav={handleNav}/>;
      case "nuevas":      return <ViewNuevas      usuario={usuario} defensas={defensas} loading={loading} onDetalle={d=>{setDetalle(d);}}/>;
      case "pendientes":  return <ViewPendientes  usuario={usuario} defensas={defensas} loading={loading} onEvidencia={d=>{setEvidencia(d);}}/>;
      case "completadas": return <ViewCompletadas usuario={usuario} defensas={defensas} loading={loading}/>;
      case "perfil":      return <ViewPerfil      usuario={usuario} onLogout={onLogout}/>;
      default:            return null;
    }
  };

  return (
    usuario.rol === 0 ? (
      <div className="admin-shell">
        <AdminSidebar usuario={usuario} active={nav} onChange={handleNav} onLogout={onLogout}/>
        <div className="admin-content">
          {renderView()}
        </div>
      </div>
    ) : (
      <div className="dashboard">
        {renderView()}
        <BottomNav active={nav} onChange={handleNav}/>
      </div>
    )
  );
}