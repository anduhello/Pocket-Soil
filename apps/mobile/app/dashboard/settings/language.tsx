import { View } from "react-native";
import {
  SettingsChoiceRow,
  SettingsGroup,
  SettingsScreen,
  SettingsSeparator,
} from "@/components/settings/settings-list";
import {
  languageLabels,
  MOBILE_LANGUAGES,
  useAppLanguage,
} from "@/lib/i18n";
import useAppSettings from "@/lib/settings";

export default function LanguagePage() {
  const { settings, setSettings } = useAppSettings();
  const { language, t } = useAppLanguage();

  return (
    <SettingsScreen>
      <SettingsGroup footer={t("languageHint")}>
        {MOBILE_LANGUAGES.map((item, index) => (
          <View key={item}>
            {index > 0 ? <SettingsSeparator /> : null}
            <SettingsChoiceRow
              label={languageLabels[item]}
              onPress={() => setSettings({ ...settings, interfaceLanguage: item })}
              selected={language === item}
            />
          </View>
        ))}
      </SettingsGroup>
    </SettingsScreen>
  );
}
