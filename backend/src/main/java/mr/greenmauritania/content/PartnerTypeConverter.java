package mr.greenmauritania.content;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/**
 * Un type inconnu en base (ancienne valeur retirée du code) est lu comme null :
 * le partenaire n'est pas affiché, mais le reste de la liste se charge.
 */
@Converter
public class PartnerTypeConverter implements AttributeConverter<PartnerType, String> {

    @Override
    public String convertToDatabaseColumn(PartnerType type) {
        return type == null ? null : type.name();
    }

    @Override
    public PartnerType convertToEntityAttribute(String value) {
        if (value == null) {
            return null;
        }
        try {
            return PartnerType.valueOf(value);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
