"""한 장짜리 이상한 점이 변해 가는 방법. 적지 않으면 천천히 비치며 생기거나 사라진다(fade).

fade 없던 것이 생기거나 있던 것이 사라짐. 투명해지는 정도만 바뀐다   tint 모양은 그대로이고 색과 빛만 바뀜(그리는 방법은 fade와 같다)
spread·spreadup·spreaddown·spreadleft·spreadright 다른 것으로 바뀌거나 열리고 흐름. 한쪽부터 스며들듯(가운데·위로·아래로·왼쪽으로·오른쪽으로)   spreadwide 틈이 양옆으로 벌어짐   spreadin 가장자리부터 안쪽으로
rise·drop·fromleft·fromright 가려진 곳에서 한 칸씩 나옴(위로·아래로·왼쪽에서·오른쪽에서)   sink 아래로 들어가 숨음
pose 자세가 바뀌거나, 크기를 맞춰 가며 다른 것이 됨   melt 여러 장을 차례로   turn 돌아섬   head 고개를 돌림   tumble 거꾸로 돎   이것들은 조금씩 다른 그림 여러 장이 된다
pose·turn·head·tumble은 그 물건이 없는 그림이 있어야 한다. ':이름'으로 사라진 모습을 가리키고, 없으면 방의 빈 그림(place.empty)을 쓴다. ':~'나 ':~이름'이면 달라지는 자리만 빈 그림으로 비운다(고개만 돌릴 때).
':+'는 천장에서 내려오는 거미처럼 한 줄에서 곧게 나온다."""
CAT = 'catSit=pose:catGone catArch=pose:catGone catFlip=turn:catGone catWhite=tint '
WAYS = dict(
    hall='fingers=spreadleft sheet=melt neck=melt boy=melt coat=pose:hatGone dollEyes=tint deerFlip=turn:deerGone girlFlip=turn:girl tile=tint',
    dining='feet=melt gaze=melt cat=melt catFlip=turn:catGone upside=tumble:cup blueCandle=tint blueChair=tint dress=tint',
    library=CAT + 'secretDoor=spreadright skullGlobe=spread skullOpen=spread ravenWings=spread lampOut=tint bustSmile=pose:headless shipFlip=turn:shipGone glowBook=tint',
    kitchen=CAT + 'doorGhost=spreadright soupHand=rise slime=spreaddown appleCore=spread skulls=spread bat=spread cupboard=spreadright snake=spreadup frog=rise hairBowl=spreaddown',
    bathroom=CAT + 'tubLady=rise cabinetSkull=spreadleft towelGhost=spread fernTeeth=spread rabbit=spread shark=spread fishBone=spreadright sinkRed=spreaddown toiletSlime=spreaddown',
    bedroom=CAT + 'wardrobe=spreadright ladyBone=spread rosesDead=spreaddown hair=spreaddown armCandle=spread woolEye=spread trunk=spreadup boyBack=turn:boyGone',
    nursery=CAT + 'horseSkull=spread soldiersAim=spreadright soldiersFall=spreadright ballApple=spread starSpider=spread jackClosed=sink teddyBack=turn:teddyGone',
    attic=CAT + 'sheetMan=melt globeSkull=spread dollTurn=melt horseBack=turn:horseGone rabbit=pose:catGone fallen=spreadright ballEye=spread bearBack=turn:bear bustSmile=pose:bustless underHand=drop',
    cellar=CAT + 'snake=spreadup flood=spreaddown puddleRed=tint jackShut=sink lampOff=tint skullShelf=spread garlic=spread chestHand=drop duckFlip=turn:duckGone glassFlip=tumble:glass green=tint frog=rise',
    greenhouse=CAT + 'tubWoman=rise trap=spread crowFly=pose:crowGone roseWilt=spreaddown candlesOut=tint rabbit=pose:catGone armorFace=head:~armorGone skullPumpkin=pose:pumpkinGone tubArm=rise underHand=drop fernDead=tint armorFlip=turn:armorGone herbBat=pose:herb2 crowTurn=turn:crowGone candleOne=tint roseWhite=tint',
    carousel=CAT + 'clownHush=pose:clownGone puddleHand=rise tellerRise=spread crowOwl=pose:crowGone shoeBone=rise rabbitBack=turn:~ elephantSnake=spread',
    mirror=CAT + 'mannSkull=spread greenHand=fromright gloveStand=pose:gloveGone dummyBack=head:~ sunMoon=spread umbrellaBat=spread ballPumpkin=spread spider=drop:+',
    ghosttrain='catSit=pose catTails=turn:~ dragonBone=spread dragonStare=pose:~ doorEyes=spreadwide wallFingers=rise batFold=pose ghostLegs=drop coffinHand=spreadright graveHand=rise lollyBite=spreadleft lollySnail=pose',
    dressing='yellowHead=rise dogSit=pose:dogGone jackBone=rise tigerOut=pose:tigerGone doorClown=spreadleft elephantBone=spread wigSnake=spread stripeHands=drop lampHand=spread wardrobeEyes=spreadright stoolLegs=spreaddown parrotBone=spread hornSnake=spreadleft pinSkull=spread parrotFlip=turn:parrotGone crow=pose:parrotGone elephantHead=tumble:elephantGone',
    circus='cabinetMan=spreadright curtainFace=spreadwide cabinetCut=spreadright lionRoar=pose:lionGone lionBone=spread rabbitSit=pose:rabbitGone megaTongue=spreaddown toad=rise accLegs=pose rabbitHorn=spreadup hatEars=pose:rabbitGone stiltPants=spreaddown lionMan=pose:lionGone wormBucket=spread bottleFlip=tumble flagFish=spreadright megaFlip=turn megaSmoke=spreadup',
    wheel='gullWake=pose:gullGone seaArm=rise seaSnake=rise:+ ghostShip=pose:shipGone mermaidBack=turn:~ mermaidBone=spread anchorSnake=spread diverWave=pose:~ railHands=rise scopeStare=pose:~ bucketHand=rise bucketOctopus=spreaddown sharkFin=rise ringSnake=spread candyJelly=spread cloudSkull=spread shipBack=turn:shipGone',
    shooting='duckBone=spread mouseBone=spread robotArms=pose:~ raccoonSit=pose:rug raccoonStand=pose:rug giraffeLong=pose:~ doorShade=spreadright gumDragon=spread scarfBug=pose cactusHand=spread penguinBack=turn bellHand=rise registerMouth=spreadup flamingo=spread roofHand=fromleft:+ awningTeeth=spreaddown popMoths=spread ducksLook=turn:~ duckUpside=tumble:noDuck gunTurn=turn:noGun',
    puppet='squirrelSit=pose:squirrelGone puppetWave=pose:~ shoesTip=pose:noShoes cuckooBone=fromleft:+ pigBoar=pose donkeyBack=turn henRoast=pose nutBack=turn paintHand=rise stringHand=drop:+ cloudSheep=pose:~ crossBones=spread curtainFingers=spreadleft waveHands=rise crocTurn=turn:noCroc swordBone=spreadright',
    bumper='redTurn=turn:noRed foxSit=pose:hood foxBone=spreadright helmetTurtle=pose:noHelmet coneGnome=spread hornFlower=spread bagMonster=spreadup bagMouth=spreadup tireDonut=spread tireSnake=spread sockPuppet=pose:sockGone meshHands=spreaddown coneFlip=tumble:noCone strawSnake=spreadright pistolBanana=pose:noPistol pistolTurn=turn:noPistol cupStand=pose:noCup',
    candy='cakeHand=rise fountSkull=rise coneSkulls=spreaddown hedgeUp=pose:den hedgeCactus=pose:den cowBone=spread caneBones=spread lampJelly=spreaddown kettleTrunk=spread houseWitch=spreadright giftClaw=spreadup cowOut=spreaddown cowTurn=spreadright tileHand=spreadup hatMushroom=pose:noHat antsLine=spreadleft wallGreen=tint',
)
def ways(room):
    out = {}
    for v in WAYS.get(room, '').split(): k, _, w = v.partition('='); a, _, b = w.partition(':'); out[k] = (a, b)
    return out
