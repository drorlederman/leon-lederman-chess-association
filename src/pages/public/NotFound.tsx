import { Link } from 'react-router-dom';
import { Seo } from '../../components/Seo';

export default function NotFound() {
  return (
    <>
      <Seo title="העמוד לא נמצא" noindex />
      <div className="container narrow not-found">
        <h1>העמוד לא נמצא</h1>
        <p>ייתכן שהקישור שגוי או שהתוכן אינו זמין עוד.</p>
        <Link to="/" className="btn btn-primary">
          חזרה לדף הבית
        </Link>
      </div>
    </>
  );
}
