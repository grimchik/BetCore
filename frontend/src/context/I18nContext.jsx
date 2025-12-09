import { createContext, useContext } from "react";
import translations from "../i18n/translations";


export const I18nContext = createContext();
export const useI18n = () => useContext(I18nContext);
export const t = (lang, key) => translations[lang][key];
