import { ArrowUp, ArrowUpRight, MapPin } from "lucide-react";
import { RhWordmark } from "@/components/rh-wordmark";
import { portalLinks, SectionLink } from "@/components/section-link";

const street = "Rua Dr. Sales de Oliveira, 1661";
const district = "Vila Industrial, Campinas - SP";
const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${street}, ${district}`)}`;

type PortalFooterProps = { editorialFont: string; instagram: string; year: string };

export function PortalFooter({ editorialFont, instagram, year }: PortalFooterProps) {
  return (
    <footer className="campus-footer">
      <div className="campus-wrap">
        <div className="footer-columns">
          <div className="footer-identity">
            <SectionLink section="inicio" className="footer-home"><RhWordmark withIcon /></SectionLink>
            <p>Enactus UniMetrocamp Wyden</p>
            <div className="campus-social">
              <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram da Enactus UniMetrocamp Wyden">
                <i className="fab fa-instagram" aria-hidden="true" />
              </a>
              <a href="https://www.linkedin.com/company/enactus-brasil" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn da Enactus Brasil">
                <i className="fab fa-linkedin-in" aria-hidden="true" />
              </a>
              <a href="https://enactus.org.br" target="_blank" rel="noopener noreferrer">
                Enactus Brasil <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>

          <nav aria-labelledby="footer-nav-title">
            <h2 id="footer-nav-title">Portal<span aria-hidden="true">.</span></h2>
            {portalLinks.slice(1).map(({ id, label }) => (
              <SectionLink key={id} section={id}>
                {id === "processo-seletivo" ? "Processo seletivo" : label}
              </SectionLink>
            ))}
          </nav>

          <address className="campus-postcard">
            <strong className={editorialFont}>Campinas.</strong>
            <b>Campus UniMetrocamp Wyden</b>
            {street}<br />{district}
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" aria-label="Ver no mapa o campus UniMetrocamp Wyden">
              <MapPin size={16} aria-hidden="true" />
              Ver no mapa
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </address>
        </div>

        <div className="campus-copyright">
          <p>© {year} RH Enactus UniMetrocamp Wyden. <span>Todos os direitos reservados.</span></p>
          <SectionLink section="inicio">
            <span>Voltar ao início</span> <ArrowUp size={19} strokeWidth={2.5} aria-hidden="true" />
          </SectionLink>
        </div>
      </div>
    </footer>
  );
}
