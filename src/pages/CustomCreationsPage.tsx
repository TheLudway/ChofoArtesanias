import { CustomCreationsSection } from "../components/CustomCreationsSection";
import type { CreacionPersonalizadaItem } from "../domain/types";

interface CustomCreationsPageProps {
  items: CreacionPersonalizadaItem[];
  whatsappNumber: string;
}

export function CustomCreationsPage({
  items,
  whatsappNumber,
}: CustomCreationsPageProps) {
  return (
    <CustomCreationsSection
      items={items}
      whatsappNumber={whatsappNumber}
      showIdeaInput
    />
  );
}
