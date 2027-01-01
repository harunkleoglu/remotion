import React from "react";
import { Composition, Folder, Still } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import { MirrorReel } from "./MirrorReel/MirrorReel";
import { Thumbnail } from "./MirrorReel/Thumbnail";
import { CarReel } from "./CarGlass/CarReel";
import { CarThumbnail } from "./CarGlass/Thumbnail";
import { MeatReel } from "./Meat/MeatReel";
import { MeatThumbnail } from "./Meat/Thumbnail";
import { BitReel } from "./BitFlip/BitReel";
import { BitThumbnail } from "./BitFlip/Thumbnail";
import { DoorReel } from "./Door/DoorReel";
import * as Door from "./Door/constants";
import { DoorCinematic } from "./Door2/Reel";
import { DoorThumbnail } from "./Door2/Thumbnail";
import { EfferReel, DURATION as EFFER_DUR } from "./Effer/Reel";
import { EfferThumbnail } from "./Effer/Thumbnail";
import { HypnicReel, DURATION as HYPNIC_DUR } from "./Hypnic/Reel";
import { HookA as KelimeA, HookB as KelimeB, HookC as KelimeC } from "./Semantic/Hooks";
import { KelimeReel, DURATION as KELIME_DUR } from "./Semantic/Reel";
import { KelimeThumbnail } from "./Semantic/Thumbnail";
import { AlarmScene3D, SCENE3D_DUR } from "./Three3D/AlarmScene";
import { AlarmdanOnceReel, DURATION as ALARMDANONCE_DUR } from "./Wake/Reel";
import { HookA as WakeA, HookB as WakeB, HookC as WakeC } from "./Wake/Hooks";
import { HookA as PhantomA, HookB as PhantomB, HookC as PhantomC } from "./Phantom/Hooks";
import { PhantomThumbnail } from "./Phantom/Thumbnail";
import { CharacterSheet, TurnSheet, PoseSheet, HandsSheet, CastLineup, Cutout, CutoutSeries, CUTOUTS, EvGenciLineup, MemoryLineup, MemoryFaces, EvGenciFaces, HandsSheet3, PhoneSheet, YakaSheet } from "./Cast/Sheet";
import { CastDemo, CAST_DEMO_FRAMES } from "./Cast/Demo";
import { Sahne1, SAHNE1_FRAMES } from "./EvGenci/Sahne1";
import { Sahne2, SAHNE2_FRAMES } from "./EvGenci/Sahne2";
import { Sahne3, SAHNE3_FRAMES } from "./EvGenci/Sahne3";
import { Sahne4, SAHNE4_FRAMES } from "./EvGenci/Sahne4";
import { KeremOdasi } from "./EvGenci/OdaReferans";
import { EvReferans, EV_REFERANS } from "./EvGenci/EvReferans";
import { Sahne5, SAHNE5_FRAMES } from "./EvGenci/Sahne5";
import { Sahne6, SAHNE6_FRAMES } from "./EvGenci/Sahne6";
import { Kapak1 } from "./EvGenci/Kapak1";
import { Kapak2 } from "./EvGenci/Kapak2";
import { Kapak3 } from "./EvGenci/Kapak3";
import { Kapak4 } from "./EvGenci/Kapak4";
import { Kapak5 } from "./EvGenci/Kapak5";
import { BellekGiris, HOOK_FRAMES } from "./Memory/Hook";
import { BellekSahne2, BELLEK2_FRAMES } from "./Memory/Sahne2";
import { BellekSahne3, BELLEK3_FRAMES } from "./Memory/Sahne3";
import { BellekSahne4, BELLEK4_FRAMES } from "./Memory/Sahne4";
import { BellekSahne5, BELLEK5_FRAMES } from "./Memory/Sahne5";
import { BellekSahne6, BELLEK6_FRAMES } from "./Memory/Sahne6";
import { RekonstruktifBellek, BELLEK_FULL_FRAMES } from "./Memory/RekonstruktifBellek";
import { BellekKapak } from "./Memory/Kapak";
import { KasapKancaA, KasapKancaB, KasapKancaC } from "./Butcher/Hooks";
import { KASAP_FRAMES, OtobustekiKasap } from "./Butcher/Reel";
import { YilKancaA, YilKancaB, YilKancaC } from "./YeniYil/Hooks";
import { YilKapak } from "./YeniYil/Kapak";
import { YIL_FRAMES, YillarHizlaniyor } from "./YeniYil/Reel";
import { KasapKapak } from "./Butcher/Kapak";
import { KapakKasap, KapakKorNokta } from "./Kapaklar/Kapaklar";
import { KorKapak } from "./BlindSpot/Kapak";
import { KOR_FRAMES, KorNokta } from "./BlindSpot/Reel";
import { KorKancaA, KorKancaB, KorKancaC } from "./BlindSpot/Hooks";
import { YUZUK_FRAMES, YuzukParmagi } from "./RingFinger/Reel";
import { MarkaKapak, MarkaProfil, MarkaTanitim } from "./Marka/Marka";
import { YuzukKapak } from "./RingFinger/Shots";
import { CigTavuk, TAVUK_FRAMES } from "./RawChicken/Reel";
import { TavukKapak } from "./RawChicken/Shots";
import { TavukKancaA, TavukKancaB, TavukKancaC } from "./RawChicken/Hooks";
import { OdaKancaA, OdaKancaB, OdaKancaC } from "./RoomChange/Hooks";
import { IsimDunya, IsimKancaA, IsimKancaB, IsimKancaC, IsimKapak } from "./YanlisIsim/Hooks";
import { COL_FRAMES, ColKumu } from "./ColKumu/Reel";
import { ColKapak } from "./ColKumu/Hooks";
import { ISIM_FRAMES, YanlisIsim } from "./YanlisIsim/Reel";
import { ODA_FRAMES, OdaDegisti } from "./RoomChange/Reel";
import { OdaKapak } from "./RoomChange/Shots";
import { YuzukKancaA, YuzukKancaB, YuzukKancaC } from "./RingFinger/Hooks";
import { EkmekKancaA, EkmekKancaB, EkmekKancaC } from "./Bread/Hooks";
import { EkmekKapak } from "./Bread/Kapak";
import { EKMEK_FRAMES, EkmekBuzdolabi } from "./Bread/Reel";
import { DogGallopSheet, DogSheet } from "./Memory/DogSheet";
import { B2Sahne1, B2SAHNE1_FRAMES } from "./EvGenci/B2Sahne1";
import { B2Sahne2, B2SAHNE2_FRAMES } from "./EvGenci/B2Sahne2";
import { B2Sahne3, B2SAHNE3_FRAMES } from "./EvGenci/B2Sahne3";
import { B2Sahne4, B2SAHNE4_FRAMES } from "./EvGenci/B2Sahne4";
import { B2Sahne5, B2SAHNE5_FRAMES } from "./EvGenci/B2Sahne5";
import { B2Sahne6, B2SAHNE6_FRAMES } from "./EvGenci/B2Sahne6";
import { B3Sahne1, B3SAHNE1_FRAMES } from "./EvGenci/B3Sahne1";
import { B3Sahne2, B3SAHNE2_FRAMES } from "./EvGenci/B3Sahne2";
import { B3Sahne3, B3SAHNE3_FRAMES } from "./EvGenci/B3Sahne3";
import { B3Sahne4, B3SAHNE4_FRAMES } from "./EvGenci/B3Sahne4";
import { B3Sahne5, B3SAHNE5_FRAMES } from "./EvGenci/B3Sahne5";
import { B3Sahne6, B3SAHNE6_FRAMES } from "./EvGenci/B3Sahne6";
import { B3Taslak } from "./EvGenci/B3Taslak";
import { B4Taslak } from "./EvGenci/B4Taslak";
import { B4Sahne1, B4SAHNE1_FRAMES } from "./EvGenci/B4Sahne1";
import { B4Sahne2, B4SAHNE2_FRAMES } from "./EvGenci/B4Sahne2";
import { B4Sahne3, B4SAHNE3_FRAMES } from "./EvGenci/B4Sahne3";
import { B4Sahne4, B4SAHNE4_FRAMES } from "./EvGenci/B4Sahne4";
import { B4Sahne5, B4SAHNE5_FRAMES } from "./EvGenci/B4Sahne5";
import {B5Sahne1, B5SAHNE1_FRAMES} from './EvGenci/B5Sahne1';
import {B5Sahne2, B5SAHNE2_FRAMES} from './EvGenci/B5Sahne2';
import {B5Sahne3, B5SAHNE3_FRAMES} from './EvGenci/B5Sahne3';
import {B5Sahne4, B5SAHNE4_FRAMES} from './EvGenci/B5Sahne4';
import {B5Sahne5, B5SAHNE5_FRAMES} from './EvGenci/B5Sahne5';
import {B5Sahne6, B5SAHNE6_FRAMES} from './EvGenci/B5Sahne6';
import { B4Sahne6, B4SAHNE6_FRAMES } from "./EvGenci/B4Sahne6";
import { P1Cartoon, P2Editorial, P3Anime, P4Story, P5Pixel } from "./Styles2D/People";
import { StilDuz, StilCizgi, StilKagit, StilRiso, StilSuluboya } from "./Styles2D/Styles";
import { HayaletTitresimReel, DURATION as HAYALETTITRESIM_DUR } from "./Phantom/Reel";
import { BurusukParmakReel, DURATION as BURUSUKPARMAK_DUR } from "./Burusuk/Reel";
import { BurusukKapak } from "./Burusuk/Shots";
// KIT:IMPORTS (scripts/kit/new.py buraya ekler)
import * as Bit from "./BitFlip/constants";
import * as Meat from "./Meat/constants";
import * as Car from "./CarGlass/constants";
import { DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH } from "./MirrorReel/constants";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AynaVsFotograf"
        component={MirrorReel}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Still id="AynaVsFotografKapak" component={Thumbnail} width={WIDTH} height={HEIGHT} />
      <Composition id="ArabaCamiNoktalar" component={CarReel} durationInFrames={Car.DURATION_IN_FRAMES} fps={Car.FPS} width={Car.WIDTH} height={Car.HEIGHT} />
      <Still id="ArabaCamiNoktalarKapak" component={CarThumbnail} width={1080} height={1920} />
      <Composition id="EtKiymaBiftek" component={MeatReel} durationInFrames={Meat.DURATION_IN_FRAMES} fps={Meat.FPS} width={Meat.WIDTH} height={Meat.HEIGHT} />
      <Still id="EtKiymaBiftekKapak" component={MeatThumbnail} width={1080} height={1920} />
      <Composition id="BitFlip" component={BitReel} durationInFrames={Bit.DURATION_IN_FRAMES} fps={Bit.FPS} width={Bit.WIDTH} height={Bit.HEIGHT} />
      <Still id="BitFlipKapak" component={BitThumbnail} width={1080} height={1920} />
      <Composition id="KapiEsigi" component={DoorReel} durationInFrames={Door.DURATION_IN_FRAMES} fps={Door.FPS} width={Door.WIDTH} height={Door.HEIGHT} />
      <Composition id="KapiEsigiSinematik" component={DoorCinematic} durationInFrames={Door.DURATION_IN_FRAMES} fps={Door.FPS} width={Door.WIDTH} height={Door.HEIGHT} />
      <Still id="KapiEsigiKapak" component={DoorThumbnail} width={1080} height={1920} />
      <Composition id="KolektifCosku" component={EfferReel} durationInFrames={EFFER_DUR} fps={30} width={1080} height={1920} />
      <Still id="KolektifCoskuKapak" component={EfferThumbnail} width={1080} height={1920} />
      <Composition id="HipnikSarsilma" component={HypnicReel} durationInFrames={HYPNIC_DUR} fps={30} width={1080} height={1920} />
      <Still id="KelimeKancaA" component={KelimeA} width={1080} height={1920} />
      <Still id="KelimeKancaB" component={KelimeB} width={1080} height={1920} />
      <Still id="KelimeKancaC" component={KelimeC} width={1080} height={1920} />
      <Composition id="KelimeAnlamsizlasma" component={KelimeReel} durationInFrames={KELIME_DUR} fps={30} width={1080} height={1920} />
      <Still id="KelimeAnlamsizlasmaKapak" component={KelimeThumbnail} width={1080} height={1920} />
      <Composition id="Alarm3D" component={AlarmScene3D} durationInFrames={SCENE3D_DUR} fps={30} width={1080} height={1920} />
      <Composition id="AlarmdanOnce" component={AlarmdanOnceReel} durationInFrames={ALARMDANONCE_DUR} fps={30} width={1080} height={1920} />
      <Still id="AlarmKancaA" component={WakeA} width={1080} height={1920} />
      <Still id="AlarmKancaB" component={WakeB} width={1080} height={1920} />
      <Still id="AlarmKancaC" component={WakeC} width={1080} height={1920} />
      <Still id="HayaletKancaA" component={PhantomA} width={1080} height={1920} />
      <Still id="HayaletKancaB" component={PhantomB} width={1080} height={1920} />
      <Still id="HayaletKancaC" component={PhantomC} width={1080} height={1920} />
      <Still id="Stil1Duz" component={StilDuz} width={1080} height={1920} />
      <Still id="Stil2Cizgi" component={StilCizgi} width={1080} height={1920} />
      <Still id="Stil3Kagit" component={StilKagit} width={1080} height={1920} />
      <Still id="Stil4Riso" component={StilRiso} width={1080} height={1920} />
      <Still id="Stil5Suluboya" component={StilSuluboya} width={1080} height={1920} />
      <Still id="Insan1Cizgifilm" component={P1Cartoon} width={1080} height={1920} />
      <Still id="Insan2Yarigercekci" component={P2Editorial} width={1080} height={1920} />
      <Still id="Insan3Anime" component={P3Anime} width={1080} height={1920} />
      <Still id="Insan4Masal" component={P4Story} width={1080} height={1920} />
      <Still id="Insan5Piksel" component={P5Pixel} width={1080} height={1920} />
      {[["Ece", "ece"], ["Kerem", "kerem"], ["Nermin", "nermin"], ["Arda", "arda"]].map(([n, id]) => (
        <React.Fragment key={id}>
          <Still id={`Karakter${n}`} component={CharacterSheet} width={1920} height={1080} defaultProps={{ id }} />
          <Still id={`Karakter${n}Donus`} component={TurnSheet} width={1920} height={1080} defaultProps={{ id }} />
          <Still id={`Karakter${n}Poz`} component={PoseSheet} width={1920} height={1080} defaultProps={{ id }} />
        </React.Fragment>
      ))}
      <Still id="KarakterEller" component={HandsSheet} width={1920} height={1080} />
      <Still id="KarakterKadro" component={CastLineup} width={1920} height={1080} />
      <Composition id="EvGenciSahne1" component={Sahne1} durationInFrames={SAHNE1_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenciSahne2" component={Sahne2} durationInFrames={SAHNE2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenciSahne3" component={Sahne3} durationInFrames={SAHNE3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenciSahne4" component={Sahne4} durationInFrames={SAHNE4_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenciSahne5" component={Sahne5} durationInFrames={SAHNE5_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenciSahne6" component={Sahne6} durationInFrames={SAHNE6_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenciKapak1" component={Kapak1} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="EvGenciKapak2" component={Kapak2} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="EvGenciKapak3" component={Kapak3} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="EvGenciKapak4" component={Kapak4} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="EvGenciKapak5" component={Kapak5} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci3Sahne1" component={B3Sahne1} durationInFrames={B3SAHNE1_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci3Sahne2" component={B3Sahne2} durationInFrames={B3SAHNE2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci3Sahne3" component={B3Sahne3} durationInFrames={B3SAHNE3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci3Sahne4" component={B3Sahne4} durationInFrames={B3SAHNE4_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci3Sahne5" component={B3Sahne5} durationInFrames={B3SAHNE5_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci3Sahne6" component={B3Sahne6} durationInFrames={B3SAHNE6_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci3Taslak" component={B3Taslak} durationInFrames={7} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci4Taslak" component={B4Taslak} durationInFrames={11} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci4Sahne1" component={B4Sahne1} durationInFrames={B4SAHNE1_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci4Sahne2" component={B4Sahne2} durationInFrames={B4SAHNE2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci4Sahne3" component={B4Sahne3} durationInFrames={B4SAHNE3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci4Sahne4" component={B4Sahne4} durationInFrames={B4SAHNE4_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci4Sahne5" component={B4Sahne5} durationInFrames={B4SAHNE5_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci4Sahne6" component={B4Sahne6} durationInFrames={B4SAHNE6_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci5Sahne1" component={B5Sahne1} durationInFrames={B5SAHNE1_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci5Sahne2" component={B5Sahne2} durationInFrames={B5SAHNE2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci5Sahne3" component={B5Sahne3} durationInFrames={B5SAHNE3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci5Sahne4" component={B5Sahne4} durationInFrames={B5SAHNE4_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci5Sahne5" component={B5Sahne5} durationInFrames={B5SAHNE5_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci5Sahne6" component={B5Sahne6} durationInFrames={B5SAHNE6_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci2Sahne1" component={B2Sahne1} durationInFrames={B2SAHNE1_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci2Sahne2" component={B2Sahne2} durationInFrames={B2SAHNE2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci2Sahne3" component={B2Sahne3} durationInFrames={B2SAHNE3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci2Sahne4" component={B2Sahne4} durationInFrames={B2SAHNE4_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci2Sahne5" component={B2Sahne5} durationInFrames={B2SAHNE5_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EvGenci2Sahne6" component={B2Sahne6} durationInFrames={B2SAHNE6_FRAMES} fps={30} width={1080} height={1920} />
      <Still id="EvGenciKadro" component={EvGenciLineup} width={1920} height={1080} />
      <Composition id="EvGenciMekanlar" component={EvReferans} durationInFrames={EV_REFERANS.length} fps={30} width={1080} height={1920} />
      <Composition id="EvGenciKeremOdasi" component={KeremOdasi} durationInFrames={3} fps={30} width={1080} height={1920} />
      <Composition id="BellekGiris" component={BellekGiris} durationInFrames={HOOK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BellekSahne2" component={BellekSahne2} durationInFrames={BELLEK2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BellekSahne3" component={BellekSahne3} durationInFrames={BELLEK3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BellekSahne4" component={BellekSahne4} durationInFrames={BELLEK4_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BellekSahne5" component={BellekSahne5} durationInFrames={BELLEK5_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BellekSahne6" component={BellekSahne6} durationInFrames={BELLEK6_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EkmekBuzdolabi" component={EkmekBuzdolabi} durationInFrames={EKMEK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KorNokta" component={KorNokta} durationInFrames={KOR_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="OtobustekiKasap" component={OtobustekiKasap} durationInFrames={KASAP_FRAMES} fps={30} width={1080} height={1920} />
      <Still id="KapakKorNokta" component={KapakKorNokta} width={1080} height={1920} />
      <Still id="KapakKasap" component={KapakKasap} width={1080} height={1920} />
      <Still id="KasapKapak" component={KasapKapak} width={1080} height={1920} />
      <Composition id="YuzukParmagi" component={YuzukParmagi} durationInFrames={YUZUK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="YillarHizlaniyor" component={YillarHizlaniyor} durationInFrames={YIL_FRAMES} fps={30} width={1080} height={1920} />
      <Still id="YilKapak" component={YilKapak} width={1080} height={1920} />
      <Still id="YilKancaA" component={YilKancaA} width={1080} height={1920} />
      <Still id="YilKancaB" component={YilKancaB} width={1080} height={1920} />
      <Still id="YilKancaC" component={YilKancaC} width={1080} height={1920} />
      <Still id="KasapKancaA" component={KasapKancaA} width={1080} height={1920} />
      <Still id="KasapKancaB" component={KasapKancaB} width={1080} height={1920} />
      <Still id="KasapKancaC" component={KasapKancaC} width={1080} height={1920} />
      <Still id="KorKapak" component={KorKapak} width={1080} height={1920} />
      <Still id="KorKancaA" component={KorKancaA} width={1080} height={1920} />
      <Still id="KorKancaB" component={KorKancaB} width={1080} height={1920} />
      <Still id="KorKancaC" component={KorKancaC} width={1080} height={1920} />
      <Still id="EkmekKapak" component={EkmekKapak} width={1080} height={1920} />
      <Still id="MarkaProfil" component={MarkaProfil} width={1080} height={1080} />
      <Still id="MarkaKapak" component={MarkaKapak} width={2560} height={1440} defaultProps={{kilavuz: false}} />
      <Still id="MarkaTanitim" component={MarkaTanitim} width={1080} height={1350} />
      <Still id="YuzukKapak" component={YuzukKapak} width={1080} height={1920} />
      <Composition id="CigTavuk" component={CigTavuk} durationInFrames={TAVUK_FRAMES} fps={30} width={1080} height={1920} />
      <Still id="TavukKapak" component={TavukKapak} width={1080} height={1920} />
      <Still id="TavukKancaA" component={TavukKancaA} width={1080} height={1920} />
      <Still id="TavukKancaB" component={TavukKancaB} width={1080} height={1920} />
      <Still id="TavukKancaC" component={TavukKancaC} width={1080} height={1920} />
      <Composition id="ColKumu" component={ColKumu} durationInFrames={COL_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ColKapak" component={ColKapak} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="YanlisIsim" component={YanlisIsim} durationInFrames={ISIM_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="OdaDegisti" component={OdaDegisti} durationInFrames={ODA_FRAMES} fps={30} width={1080} height={1920} />
      <Still id="OdaKapak" component={OdaKapak} width={1080} height={1920} />
      <Still id="IsimKancaA" component={IsimKancaA} width={1080} height={1920} />
      <Still id="IsimKancaB" component={IsimKancaB} width={1080} height={1920} />
      <Still id="IsimKancaC" component={IsimKancaC} width={1080} height={1920} />
      <Still id="IsimKapak" component={IsimKapak} width={1080} height={1920} />
      <Still id="IsimDunya" component={IsimDunya} width={1080} height={1920} />
      <Still id="OdaKancaA" component={OdaKancaA} width={1080} height={1920} />
      <Still id="OdaKancaB" component={OdaKancaB} width={1080} height={1920} />
      <Still id="OdaKancaC" component={OdaKancaC} width={1080} height={1920} />
      <Still id="YuzukKancaA" component={YuzukKancaA} width={1080} height={1920} />
      <Still id="YuzukKancaB" component={YuzukKancaB} width={1080} height={1920} />
      <Still id="YuzukKancaC" component={YuzukKancaC} width={1080} height={1920} />
      <Still id="EkmekKancaA" component={EkmekKancaA} width={1080} height={1920} />
      <Still id="EkmekKancaB" component={EkmekKancaB} width={1080} height={1920} />
      <Still id="EkmekKancaC" component={EkmekKancaC} width={1080} height={1920} />
      <Still id="BellekKapak" component={BellekKapak} width={1080} height={1920} />
      <Composition id="RekonstruktifBellek" component={RekonstruktifBellek} durationInFrames={BELLEK_FULL_FRAMES} fps={30} width={1080} height={1920} />
      <Still id="BellekKopek" component={DogSheet} width={1920} height={1080} />
      <Still id="BellekKopekKosu" component={DogGallopSheet} width={1920} height={1080} />
      <Still id="BellekKadro" component={MemoryLineup} width={1920} height={1080} />
      <Still id="BellekYuzler" component={MemoryFaces} width={1920} height={1080} />
      {(["mert", "can"] as const).map((id) => {
        const n = id[0].toUpperCase() + id.slice(1);
        return (
          <React.Fragment key={id}>
            <Still id={`Bellek${n}`} component={CharacterSheet} width={1920} height={1080} defaultProps={{ id }} />
            <Still id={`Bellek${n}Donus`} component={TurnSheet} width={1920} height={1080} defaultProps={{ id }} />
          </React.Fragment>
        );
      })}
      <Still id="EvGenciYuzler" component={EvGenciFaces} width={1920} height={1080} />
      <Still id="YakaReferans" component={YakaSheet} width={2160} height={2400} />
      <Still id="TelefonReferans" component={PhoneSheet} width={2160} height={2000} defaultProps={{ id: "mert" }} />
      <Still id="ElReferansKerem" component={HandsSheet3} width={1920} height={1800} defaultProps={{ id: "kerem-ev" }} />
      <Still id="ElReferansBaba" component={HandsSheet3} width={1920} height={1800} defaultProps={{ id: "baba" }} />
      {(["anne", "baba", "kerem-ev", "emre", "tayfun"] as const).map((id) => {
        const n = id === "kerem-ev" ? "Kerem26" : id[0].toUpperCase() + id.slice(1);
        return (
          <React.Fragment key={id}>
            <Still id={`EvGenci${n}`} component={CharacterSheet} width={1920} height={1080} defaultProps={{ id }} />
            <Still id={`EvGenci${n}Donus`} component={TurnSheet} width={1920} height={1080} defaultProps={{ id }} />
          </React.Fragment>
        );
      })}
      <Composition id="KarakterKesitSeri" component={CutoutSeries} durationInFrames={CUTOUTS.length} fps={30} width={900} height={1400} />
      <Composition id="KarakterHareketTesti" component={CastDemo} durationInFrames={CAST_DEMO_FRAMES} fps={30} width={1080} height={1920} />
      <Still id="KarakterKesit" component={Cutout} width={900} height={1400} defaultProps={{ id: "ece", pose: "ayakta" as const, view: 0 as number | undefined, expr: undefined as number | undefined }} />
      <Still id="HayaletTitresimKapak" component={PhantomThumbnail} width={1080} height={1920} />
      <Composition id="HayaletTitresim" component={HayaletTitresimReel} durationInFrames={HAYALETTITRESIM_DUR} fps={30} width={1080} height={1920} />
      <Composition id="BurusukParmak" component={BurusukParmakReel} durationInFrames={BURUSUKPARMAK_DUR} fps={30} width={1080} height={1920} />
      <Composition id="BurusukKapak" component={BurusukKapak} durationInFrames={1} fps={30} width={1080} height={1920} />
      {/* KIT:COMPOSITIONS (scripts/kit/new.py buraya ekler) */}
      <Folder name="Elements">
        <Composition
          id="Logo"
          component={Logo}
          durationInFrames={150}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            logoColor1: "#91EAE4",
            logoColor2: "#86A8E7",
          }}
        />
        <Composition
          id="Title"
          component={Title}
          durationInFrames={115}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            titleText: "Welcome to Remotion",
            titleColor: "#000000",
          }}
        />
      </Folder>
      <Composition
        // You can take the "id" to render a video:
        // bunx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
        }}
      />

    </>
  );
};
