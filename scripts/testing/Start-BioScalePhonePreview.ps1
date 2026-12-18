# Run on the evaluation PC for an authorized session on a trusted private network.
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ipaddress]$ComputerAddress,
    [Parameter(Mandatory)][ipaddress]$PhoneAddress
)
$ErrorActionPreference = 'Stop'
function Test-PrivateIPv4([ipaddress]$Address) {
    $b = $Address.GetAddressBytes()
    return $b.Length -eq 4 -and ($b[0] -eq 10 -or
        ($b[0] -eq 172 -and $b[1] -ge 16 -and $b[1] -le 31) -or
        ($b[0] -eq 192 -and $b[1] -eq 168))
}
if (!(Test-PrivateIPv4 $ComputerAddress) -or !(Test-PrivateIPv4 $PhoneAddress) -or $ComputerAddress.Equals($PhoneAddress)) {
    throw 'Informe endereços IPv4 privados distintos do computador e do iPhone.'
}
$interface = Get-NetIPAddress -AddressFamily IPv4 -IPAddress $ComputerAddress.IPAddressToString
$netProfile = Get-NetConnectionProfile -InterfaceIndex $interface.InterfaceIndex
if ($netProfile.NetworkCategory -ne 'Private') { throw 'A interface escolhida precisa estar numa rede privada de confiança.' }
if (!(Get-NetFirewallProfile -Name Private).Enabled) { throw 'O firewall do perfil privado precisa estar ativo.' }
$source = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:3260/' -TimeoutSec 10
if ($source.StatusCode -ne 200) { throw 'Prévia de avaliação indisponível em 3260.' }
$node = (Get-Command node.exe -CommandType Application).Source
$ruleName = 'BioScale-iPhone-' + [guid]::NewGuid().ToString()
$rule = New-NetFirewallRule -Name $ruleName -DisplayName $ruleName -Direction Inbound -Action Allow -Protocol TCP -LocalPort 3261 -Profile Private -Program $node -InterfaceAlias $interface.InterfaceAlias -LocalAddress $ComputerAddress.IPAddressToString -RemoteAddress $PhoneAddress.IPAddressToString
try {
    Write-Host "Abra http://${ComputerAddress}:3261/ no Safari. Ctrl+C encerra a sessão. Regra temporária: $ruleName"
    & $node (Join-Path $PSScriptRoot 'phone-preview.mjs') $ComputerAddress.IPAddressToString $PhoneAddress.IPAddressToString
    if ($LASTEXITCODE) { throw 'A sessão de acesso local terminou com erro.' }
} finally {
    Remove-NetFirewallRule -Name $rule.Name
}
