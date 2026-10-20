package com.veloce.qivra

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.compose.viewModel
import kotlinx.coroutines.launch
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.PUT

data class Settings(
    val language: String = "auto", val tone: String = "natural", val formality: String = "casual",
    val messageLength: String = "balanced", val emojiLevel: String = "some",
    val punctuationStyle: String = "standard", val capitalizationStyle: String = "standard",
    val useSlang: Boolean = true, val useAbbreviations: Boolean = true,
    val conversationalInitiative: String = "balanced", val autoReplyEnabled: Boolean = false,
    val defaultReplyMode: String = "draft_only", val replyDelaySeconds: Int = 0,
    val confidenceThreshold: Int = 80
)
data class SettingsResponse(val settings: Settings)
data class ErrorResponse(val error: String? = null)

interface VeloceApi {
    @GET("api/settings") suspend fun getSettings(): SettingsResponse
    @PUT("api/settings") suspend fun saveSettings(@Body settings: Settings): SettingsResponse
}

private val api: VeloceApi by lazy {
    Retrofit.Builder().baseUrl(BuildConfig.API_BASE_URL)
        .addConverterFactory(GsonConverterFactory.create()).build().create(VeloceApi::class.java)
}

class SettingsViewModel : ViewModel() {
    var settings by mutableStateOf(Settings()); private set
    var status by mutableStateOf("Loading settings…"); private set
    var busy by mutableStateOf(false); private set

    init { load() }
    fun update(transform: (Settings) -> Settings) { settings = transform(settings) }
    fun load() = viewModelScope.launch {
        busy = true
        try { settings = api.getSettings().settings; status = "Settings loaded" }
        catch (e: Exception) { status = "Could not connect. Start the backend and check API URL." }
        finally { busy = false }
    }
    fun save() = viewModelScope.launch {
        busy = true
        try { settings = api.saveSettings(settings).settings; status = "Saved successfully" }
        catch (e: Exception) { status = "Save failed. Check backend and database." }
        finally { busy = false }
    }
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) { super.onCreate(savedInstanceState); setContent { MaterialTheme { PersonalizationScreen() } } }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PersonalizationScreen(vm: SettingsViewModel = viewModel()) {
    val s = vm.settings
    Scaffold(topBar = { TopAppBar(title = { Text("VeloceQivra") }, subtitle = { Text("Personalization") }) }) { padding ->
        Column(Modifier.padding(padding).padding(16.dp).fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Text("Make replies sound like you", style = MaterialTheme.typography.headlineSmall)
            Text("These are global defaults. Contact-specific settings and messaging integrations will be added in later stages.")
            ChoiceField("Tone", s.tone, listOf("natural", "friendly", "professional", "playful", "empathetic")) { v -> vm.update { it.copy(tone = v) } }
            ChoiceField("Formality", s.formality, listOf("casual", "balanced", "formal")) { v -> vm.update { it.copy(formality = v) } }
            ChoiceField("Message length", s.messageLength, listOf("short", "balanced", "detailed")) { v -> vm.update { it.copy(messageLength = v) } }
            ChoiceField("Emoji use", s.emojiLevel, listOf("none", "some", "frequent")) { v -> vm.update { it.copy(emojiLevel = v) } }
            ChoiceField("Punctuation", s.punctuationStyle, listOf("minimal", "standard", "expressive")) { v -> vm.update { it.copy(punctuationStyle = v) } }
            ChoiceField("Capitalization", s.capitalizationStyle, listOf("standard", "lowercase", "match_contact")) { v -> vm.update { it.copy(capitalizationStyle = v) } }
            ChoiceField("Initiative", s.conversationalInitiative, listOf("reserved", "balanced", "proactive")) { v -> vm.update { it.copy(conversationalInitiative = v) } }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { Text("Use slang"); Switch(checked = s.useSlang, onCheckedChange = { v -> vm.update { it.copy(useSlang = v) } }) }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { Text("Use abbreviations"); Switch(checked = s.useAbbreviations, onCheckedChange = { v -> vm.update { it.copy(useAbbreviations = v) } }) }
            Divider()
            Text("Automation", style = MaterialTheme.typography.titleLarge)
            Text("Automatic replies are disabled by default in this foundation.")
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { Text("Enable auto-reply (not connected yet)"); Switch(checked = s.autoReplyEnabled, onCheckedChange = { v -> vm.update { it.copy(autoReplyEnabled = v) } }) }
            ChoiceField("Reply mode", s.defaultReplyMode, listOf("paused", "draft_only", "automatic")) { v -> vm.update { it.copy(defaultReplyMode = v) } }
            Text("Reply delay: ${s.replyDelaySeconds} seconds")
            Slider(value = s.replyDelaySeconds.toFloat(), onValueChange = { v -> vm.update { it.copy(replyDelaySeconds = v.toInt()) } }, valueRange = 0f..300f, steps = 59)
            Text("Minimum confidence: ${s.confidenceThreshold}%")
            Slider(value = s.confidenceThreshold.toFloat(), onValueChange = { v -> vm.update { it.copy(confidenceThreshold = v.toInt()) } }, valueRange = 50f..100f, steps = 49)
            Button(onClick = { vm.save() }, enabled = !vm.busy, modifier = Modifier.fillMaxWidth()) { Text(if (vm.busy) "Please wait…" else "Save settings") }
            OutlinedButton(onClick = { vm.load() }, enabled = !vm.busy, modifier = Modifier.fillMaxWidth()) { Text("Reload from server") }
            Text(vm.status, style = MaterialTheme.typography.bodyMedium)
            Text("Development build only — no messages are read or sent.", style = MaterialTheme.typography.labelMedium)
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChoiceField(label: String, selected: String, options: List<String>, onSelect: (String) -> Unit) {
    var expanded by remember { mutableStateOf(false) }
    ExposedDropdownMenuBox(expanded = expanded, onExpandedChange = { expanded = it }) {
        OutlinedTextField(value = selected.replace('_', ' '), onValueChange = {}, readOnly = true, label = { Text(label) }, trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded) }, modifier = Modifier.menuAnchor().fillMaxWidth())
        ExposedDropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            options.forEach { option -> DropdownMenuItem(text = { Text(option.replace('_', ' ')) }, onClick = { onSelect(option); expanded = false }) }
        }
    }
}
